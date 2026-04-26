package main

import (
	"bytes"
	"crypto/hmac"
	"crypto/md5"
	"crypto/sha1"
	"crypto/sha256"
	"crypto/sha512"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"hash"
	"html"
	"html/template"
	"io/ioutil"
	"log"
	"math"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"regexp"
	"strconv"
	"strings"
	"time"

	"sort"
	"unicode"
	"unicode/utf8"

	"github.com/btcsuite/btcd/btcec/v2"
	"github.com/btcsuite/btcd/btcutil"
	"github.com/btcsuite/btcd/chaincfg"
	"github.com/clbanning/mxj"
	"github.com/elliotchance/phpserialize"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/golang-jwt/jwt/v4"
	"github.com/google/uuid"
	"github.com/gosimple/slug"
	"github.com/joho/godotenv"
	hdwallet "github.com/miguelmota/go-ethereum-hdwallet"
	"github.com/skip2/go-qrcode"
	"github.com/tdewolff/minify/v2"
	"github.com/tdewolff/minify/v2/svg"
	"github.com/tyler-smith/go-bip39"
	"golang.org/x/crypto/bcrypt"
	"golang.org/x/text/encoding/charmap"
	"golang.org/x/text/transform"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Println("Error loading .env file")
	}

	port := flag.Int("port", 8080, "port to listen on")
	dev := flag.Bool("dev", false, "enable dev mode for hot-reloading templates")
	flag.Parse()

	addr := fmt.Sprintf("localhost:%d", *port)

	var tmpl *template.Template
	if !*dev {
		var err error
		tmpl, err = template.ParseFiles("templates/index.html")
		if err != nil {
			log.Fatalf("Error parsing template: %v", err)
		}
		log.Println("Templates parsed and cached.")
	} else {
		log.Println("Dev mode enabled: templates will be reloaded on each request.")
	}

	http.Handle("/static/", http.StripPrefix("/static/", http.FileServer(http.Dir("static"))))

	http.HandleFunc("/", homeHandler(tmpl, *dev))
	http.HandleFunc("/api/base64/encode", base64EncodeHandler)
	http.HandleFunc("/api/base64/decode", base64DecodeHandler)
	http.HandleFunc("/api/php/serialize", phpSerializeHandler)
	http.HandleFunc("/api/php/unserialize", phpUnserializeHandler)
	http.HandleFunc("/api/php/unserialize/fix", phpUnserializeFixHandler)
	http.HandleFunc("/api/php/array-to-json", phpArrayToJSONHandler)
	http.HandleFunc("/api/json-to-php-array", jsonToPHPArrayHandler)
	http.HandleFunc("/api/xml-to-json", xmlToJsonHandler)
	http.HandleFunc("/api/json-to-xml", jsonToXmlHandler)
	http.HandleFunc("/api/json/pretty", jsonPrettyHandler)
	http.HandleFunc("/api/json/minify", jsonMinifyHandler)
	http.HandleFunc("/api/json/validate", jsonValidateHandler)
	http.HandleFunc("/api/url/encode", urlEncodeHandler)
	http.HandleFunc("/api/url/decode", urlDecodeHandler)
	http.HandleFunc("/api/hash", hashHandler)
	http.HandleFunc("/api/timestamp/to-time", timestampToTimeHandler)
	http.HandleFunc("/api/timestamp/to-timestamp", timeToTimestampHandler)
	http.HandleFunc("/api/timestamp/manipulate", timestampManipulateHandler)
	http.HandleFunc("/api/jwt/decode", jwtDecodeHandler)
	http.HandleFunc("/api/jwt/encode", jwtEncodeHandler)
	http.HandleFunc("/api/uuid/generate", uuidGenerateHandler)
	http.HandleFunc("/api/html/encode", htmlEncodeHandler)
	http.HandleFunc("/api/html/decode", htmlDecodeHandler)
	http.HandleFunc("/api/slugify", slugifyHandler)
	http.HandleFunc("/api/hmac/generate", hmacGenerateHandler)
	http.HandleFunc("/api/color/convert", colorConvertHandler)
	http.HandleFunc("/api/keccak256", keccak256Handler)
	http.HandleFunc("/api/mnemonic/generate", mnemonicGenerateHandler)
	http.HandleFunc("/api/hd-wallet/generate", hdWalletGenerateHandler)
	http.HandleFunc("/api/eth/address/validate", ethAddressValidateHandler)
	http.HandleFunc("/api/btc/address/validate", btcAddressValidateHandler)
	http.HandleFunc("/api/btc/wallet/generate", btcWalletGenerateHandler)
	http.HandleFunc("/api/eth/gas-price", ethGasPriceHandler)
	http.HandleFunc("/api/btc/fee-estimator", btcFeeEstimatorHandler)
	http.HandleFunc("/api/bcrypt/generate", bcryptGenerateHandler)
	http.HandleFunc("/api/bcrypt/validate", bcryptValidateHandler)
	http.HandleFunc("/api/encoding/fix", handleEncodingFix)
	http.HandleFunc("/api/json-to-code", jsonToCodeHandler)
	http.HandleFunc("/api/svg/minify", svgMinifyHandler)
	http.HandleFunc("/api/qr/generate", qrCodeGenerateHandler)
	http.HandleFunc("/api/ip/calculate", ipSubnetCalculateHandler)
	http.HandleFunc("/get-default-lang", getDefaultLangHandler)

	log.Printf("Сервер запущен на http://%s\n", addr)
	log.Fatal(http.ListenAndServe(addr, nil))
}

func getDefaultLangHandler(w http.ResponseWriter, r *http.Request) {
	defaultLang := os.Getenv("DEFAULT_LANG")
	if defaultLang == "" {
		defaultLang = "en" // Fallback
	}
	w.Write([]byte(defaultLang))
}

func qrCodeGenerateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	if req.Input == "" {
		writeJSON(w, apiResponse{Error: "Input text cannot be empty"})
		return
	}

	// Generate the QR code PNG into a byte slice
	png, err := qrcode.Encode(req.Input, qrcode.Medium, 256)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to generate QR code: " + err.Error()})
		return
	}

	// Encode the PNG bytes to a Base64 string
	base64String := base64.StdEncoding.EncodeToString(png)

	// Create a Data URI
	dataURI := "data:image/png;base64," + base64String

	writeJSON(w, apiResponse{Output: dataURI})
}

func svgMinifyHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	m := minify.New()
	m.AddFunc("image/svg+xml", svg.Minify)

	minified, err := m.String("image/svg+xml", req.Input)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to minify SVG: " + err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: minified})
}

type jsonToCodeRequest struct {
	Input string `json:"input"`
	Lang  string `json:"lang"`
}

func jsonToCodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req jsonToCodeRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON request body: " + err.Error()})
		return
	}

	var data interface{}
	if err := json.Unmarshal([]byte(req.Input), &data); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid input JSON: " + err.Error()})
		return
	}

	output, err := generateCodeFromJSON(data, req.Lang, "Root")
	if err != nil {
		writeJSON(w, apiResponse{Error: err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: output})
}

// --- Helpers for JSON to Code ---

func generateCodeFromJSON(data interface{}, lang string, rootName string) (string, error) {
	switch lang {
	case "go":
		return generateGoStruct(rootName, data)
	case "typescript":
		return generateTypeScriptInterfaces(rootName, data)
	case "python":
		return generatePythonDataclasses(rootName, data)
	default:
		return "", fmt.Errorf("unsupported language: %s", lang)
	}
}

func toGoPascalCase(s string) string {
	if s == "" {
		return ""
	}
	// A list of common initialisms.
	initialisms := map[string]bool{
		"API": true, "CPU": true, "CSS": true, "DNS": true, "EOF": true,
		"GUID": true, "HTML": true, "HTTP": true, "HTTPS": true, "ID": true,
		"IP": true, "JSON": true, "LHS": true, "QPS": true, "RAM": true,
		"RHS": true, "RPC": true, "SLA": true, "SMTP": true, "SQL": true,
		"SSH": true, "TCP": true, "TLS": true, "TTL": true, "UDP": true,
		"UI": true, "UID": true, "UUID": true, "URI": true, "URL": true,
		"UTF8": true, "VM": true, "XML": true, "XMPP": true, "XSRF": true,
		"XSS": true,
	}

	// Split by non-alphanumeric characters
	parts := regexp.MustCompile(`[^a-zA-Z0-9]+`).Split(s, -1)
	var result strings.Builder
	for _, part := range parts {
		if part == "" {
			continue
		}
		upper := strings.ToUpper(part)
		if initialisms[upper] {
			result.WriteString(upper)
		} else {
			result.WriteString(strings.Title(part))
		}
	}
	return result.String()
}

func generateGoStruct(name string, data interface{}) (string, error) {
	var sb strings.Builder
	structs := make(map[string]string)

	var doGen func(n string, d interface{}) (string, error)
	doGen = func(n string, d interface{}) (string, error) {
		switch v := d.(type) {
		case map[string]interface{}:
			pascalName := toGoPascalCase(n)
			var structFields strings.Builder

			// Sort keys for consistent output
			keys := make([]string, 0, len(v))
			for k := range v {
				keys = append(keys, k)
			}
			sort.Strings(keys)

			for _, key := range keys {
				value := v[key]
				fieldName := toGoPascalCase(key)
				fieldType, err := doGen(fieldName, value)
				if err != nil {
					return "", err
				}
				structFields.WriteString(fmt.Sprintf("    %s %s `json:\"%s\"`\n", fieldName, fieldType, key))
			}

			structDef := fmt.Sprintf("type %s struct {\n%s}\n", pascalName, structFields.String())
			structs[pascalName] = structDef
			return pascalName, nil
		case []interface{}:
			if len(v) == 0 {
				return "[]interface{}", nil
			}
			elemType, err := doGen(strings.TrimSuffix(n, "s"), v[0])
			if err != nil {
				return "", err
			}
			return "[]" + elemType, nil
		case string:
			return "string", nil
		case float64:
			return "float64", nil
		case bool:
			return "bool", nil
		case nil:
			return "interface{}", nil
		default:
			return "", fmt.Errorf("unsupported type %T for field %s", v, n)
		}
	}

	if _, err := doGen(name, data); err != nil {
		return "", err
	}

	// Sort struct keys for deterministic order
	sortedNames := make([]string, 0, len(structs))
	for k := range structs {
		sortedNames = append(sortedNames, k)
	}
	sort.Strings(sortedNames)

	for _, structName := range sortedNames {
		sb.WriteString(structs[structName])
		sb.WriteString("\n")
	}

	return sb.String(), nil
}

func toPascalCase(s string) string {
	if s == "" {
		return ""
	}
	parts := regexp.MustCompile(`[^a-zA-Z0-9]+`).Split(s, -1)
	var result strings.Builder
	for _, part := range parts {
		if part == "" {
			continue
		}
		result.WriteString(strings.Title(part))
	}
	return result.String()
}

func toCamelCase(s string) string {
	pascal := toPascalCase(s)
	if pascal == "" {
		return ""
	}
	firstChar := unicode.ToLower(rune(pascal[0]))
	return string(firstChar) + pascal[1:]
}

func generateTypeScriptInterfaces(name string, data interface{}) (string, error) {
	var sb strings.Builder
	interfaces := make(map[string]string)

	var doGen func(n string, d interface{}) (string, error)
	doGen = func(n string, d interface{}) (string, error) {
		switch v := d.(type) {
		case map[string]interface{}:
			pascalName := toPascalCase(n)
			var fields strings.Builder

			keys := make([]string, 0, len(v))
			for k := range v {
				keys = append(keys, k)
			}
			sort.Strings(keys)

			for _, key := range keys {
				value := v[key]
				fieldType, err := doGen(key, value)
				if err != nil {
					return "", err
				}
				fields.WriteString(fmt.Sprintf("    %s: %s;\n", key, fieldType))
			}

			if _, exists := interfaces[pascalName]; !exists {
				interfaceDef := fmt.Sprintf("interface %s {\n%s}\n", pascalName, fields.String())
				interfaces[pascalName] = interfaceDef
			}
			return pascalName, nil
		case []interface{}:
			if len(v) == 0 {
				return "any[]", nil
			}
			elemType, err := doGen(strings.TrimSuffix(n, "s"), v[0])
			if err != nil {
				return "", err
			}
			return elemType + "[]", nil
		case string:
			return "string", nil
		case float64:
			return "number", nil
		case bool:
			return "boolean", nil
		case nil:
			return "null", nil
		default:
			return "any", nil
		}
	}

	if _, err := doGen(name, data); err != nil {
		return "", err
	}

	sortedNames := make([]string, 0, len(interfaces))
	for k := range interfaces {
		sortedNames = append(sortedNames, k)
	}
	sort.Sort(sort.Reverse(sort.StringSlice(sortedNames)))

	for _, intfName := range sortedNames {
		sb.WriteString(interfaces[intfName])
		sb.WriteString("\n")
	}

	return sb.String(), nil
}

func generatePythonDataclasses(name string, data interface{}) (string, error) {
	var sb strings.Builder
	classes := make(map[string]string)
	imports := map[string]bool{"dataclasses": true, "typing": true}

	var doGen func(n string, d interface{}) (string, error)
	doGen = func(n string, d interface{}) (string, error) {
		switch v := d.(type) {
		case map[string]interface{}:
			pascalName := toPascalCase(n)
			var fields strings.Builder

			keys := make([]string, 0, len(v))
			for k := range v {
				keys = append(keys, k)
			}
			sort.Strings(keys)

			for _, key := range keys {
				value := v[key]
				pyName := strings.ReplaceAll(key, "-", "_")
				fieldType, err := doGen(key, value)
				if err != nil {
					return "", err
				}
				fields.WriteString(fmt.Sprintf("    %s: %s\n", pyName, fieldType))
			}

			if _, exists := classes[pascalName]; !exists {
				classDef := fmt.Sprintf("@dataclass\nclass %s:\n%s", pascalName, fields.String())
				classes[pascalName] = classDef
			}
			return pascalName, nil
		case []interface{}:
			if len(v) == 0 {
				imports["Any"] = true
				return "List[Any]", nil
			}
			imports["List"] = true
			elemType, err := doGen(strings.TrimSuffix(n, "s"), v[0])
			if err != nil {
				return "", err
			}
			return fmt.Sprintf("List[%s]", elemType), nil
		case string:
			return "str", nil
		case float64:
			return "float", nil
		case bool:
			return "bool", nil
		case nil:
			imports["Optional"] = true
			imports["Any"] = true
			return "Optional[Any]", nil
		default:
			imports["Any"] = true
			return "Any", nil
		}
	}

	if _, err := doGen(name, data); err != nil {
		return "", err
	}

	// Build imports string
	if imports["dataclasses"] {
		sb.WriteString("from dataclasses import dataclass\n")
	}

	typingImports := []string{}
	if imports["List"] {
		typingImports = append(typingImports, "List")
	}
	if imports["Optional"] {
		typingImports = append(typingImports, "Optional")
	}
	if imports["Any"] {
		typingImports = append(typingImports, "Any")
	}
	if len(typingImports) > 0 {
		sort.Strings(typingImports)
		sb.WriteString(fmt.Sprintf("from typing import %s\n", strings.Join(typingImports, ", ")))
	}
	sb.WriteString("\n\n")

	sortedNames := make([]string, 0, len(classes))
	for k := range classes {
		sortedNames = append(sortedNames, k)
	}
	sort.Sort(sort.Reverse(sort.StringSlice(sortedNames)))

	for i, className := range sortedNames {
		sb.WriteString(classes[className])
		if i < len(sortedNames)-1 {
			sb.WriteString("\n\n")
		}
	}

	return sb.String(), nil
}

func bcryptGenerateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Input), bcrypt.DefaultCost)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to generate hash: " + err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: string(hashedPassword)})
}

func bcryptValidateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req struct {
		Password string `json:"password"`
		Hash     string `json:"hash"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	err := bcrypt.CompareHashAndPassword([]byte(req.Hash), []byte(req.Password))
	if err != nil {
		writeJSON(w, apiResponse{Error: "Password and hash do not match"})
		return
	}

	writeJSON(w, apiResponse{Output: "Password and hash match"})
}

type EncodingRequest struct {
	Input    string `json:"input"`
	Strategy string `json:"strategy"`
}

func handleEncodingFix(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req EncodingRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON: " + err.Error()})
		return
	}

	var result string
	var err error

	switch req.Strategy {
	case "win1251-to-utf8":
		result, err = fixWin1251ToUtf8(req.Input)
	case "utf8-to-win1251":
		result, err = fixUtf8ToWin1251(req.Input)
	case "auto":
		// Heuristic: try both and see which one produces more Cyrillic characters.
		res1, err1 := fixWin1251ToUtf8(req.Input)
		cyrillicCount1 := 0
		if err1 == nil {
			cyrillicCount1 = countCyrillic(res1)
		}

		res2, err2 := fixUtf8ToWin1251(req.Input)
		cyrillicCount2 := 0
		if err2 == nil {
			cyrillicCount2 = countCyrillic(res2)
		}

		if cyrillicCount1 > cyrillicCount2 && cyrillicCount1 > 0 {
			result = res1
		} else if cyrillicCount2 > 0 {
			result = res2
		} else {
			result = req.Input // No improvement
		}

	default:
		err = fmt.Errorf("unknown strategy: %s", req.Strategy)
	}

	if err != nil {
		writeJSON(w, apiResponse{Error: err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: result})
}

// "ïðèâåò" -> "привет"
func fixWin1251ToUtf8(input string) (string, error) {
	// The input string is UTF-8, but its bytes represent win1251 characters.
	// We need to get those raw bytes and decode them as win1251.
	// A simple cast works if the original source was treated as ISO-8859-1 (latin1)
	// which is common. Each char becomes one byte.
	byteSlice := make([]byte, len(input))
	for i, r := range input {
		// This is a potential point of failure if the mojibake contains multi-byte UTF-8 chars
		if r > 255 {
			return "", errors.New("input contains multi-byte UTF-8 characters, cannot be simple mojibake")
		}
		byteSlice[i] = byte(r)
	}

	decoder := charmap.Windows1251.NewDecoder()
	reader := transform.NewReader(bytes.NewReader(byteSlice), decoder)
	decodedBytes, err := ioutil.ReadAll(reader)
	if err != nil {
		return "", err
	}
	return string(decodedBytes), nil
}

// "РїСЂРёРІРµС‚" -> "привет"
func fixUtf8ToWin1251(input string) (string, error) {
	// The input is a valid UTF-8 string that resulted from misinterpreting
	// original UTF-8 bytes as win1251. We need to reverse this.
	// This means we need to get the win1251 bytes of the input string and then
	// interpret those bytes as UTF-8.
	encoder := charmap.Windows1251.NewEncoder()
	encodedBytes, _, err := transform.Bytes(encoder, []byte(input))
	if err != nil {
		return "", err
	}

	// Now, check if the resulting byte sequence is valid UTF-8
	if !utf8.Valid(encodedBytes) {
		return "", errors.New("the resulting byte sequence is not valid UTF-8")
	}

	return string(encodedBytes), nil
}

func countCyrillic(s string) int {
	count := 0
	for _, r := range s {
		// Check if the rune is in the Cyrillic block
		if r >= 0x0400 && r <= 0x04FF {
			count++
		}
	}
	return count
}

func btcWalletGenerateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req struct {
		Type string `json:"type"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON: " + err.Error()})
		return
	}

	// 1. Generate a new private key
	btcecPrivKey, err := btcec.NewPrivateKey()
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to generate private key: " + err.Error()})
		return
	}

	// 2. Create WIF
	wif, err := btcutil.NewWIF(btcecPrivKey, &chaincfg.MainNetParams, true) // true for compressed pubkey
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to create WIF: " + err.Error()})
		return
	}

	// 3. Get compressed public key
	pubKeyBytes := wif.PrivKey.PubKey().SerializeCompressed()
	pubKeyHex := hex.EncodeToString(pubKeyBytes)

	// 4. Generate address based on type
	var address btcutil.Address
	switch req.Type {
	case "legacy": // P2PKH
		pubKeyHash := btcutil.Hash160(pubKeyBytes)
		address, err = btcutil.NewAddressPubKeyHash(pubKeyHash, &chaincfg.MainNetParams)
		if err != nil {
			writeJSON(w, apiResponse{Error: "Failed to create legacy address: " + err.Error()})
			return
		}
	case "segwit": // P2SH-P2WPKH
		pubKeyHash := btcutil.Hash160(pubKeyBytes)
		witnessProg := append([]byte{0x00, 0x14}, pubKeyHash...) // witness version 0, push 20 bytes
		scriptHash := btcutil.Hash160(witnessProg)
		address, err = btcutil.NewAddressScriptHashFromHash(scriptHash, &chaincfg.MainNetParams)
		if err != nil {
			writeJSON(w, apiResponse{Error: "Failed to create segwit address: " + err.Error()})
			return
		}
	case "bech32": // P2WPKH
		pubKeyHash := btcutil.Hash160(pubKeyBytes)
		address, err = btcutil.NewAddressWitnessPubKeyHash(pubKeyHash, &chaincfg.MainNetParams)
		if err != nil {
			writeJSON(w, apiResponse{Error: "Failed to create bech32 address: " + err.Error()})
			return
		}
	default:
		writeJSON(w, apiResponse{Error: "Invalid address type specified"})
		return
	}

	res := struct {
		PrivateKeyWIF string `json:"private_key_wif"`
		PublicKeyHex  string `json:"public_key_hex"`
		Address       string `json:"address"`
	}{
		PrivateKeyWIF: wif.String(),
		PublicKeyHex:  pubKeyHex,
		Address:       address.String(),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(res)
}

func homeHandler(tmpl *template.Template, dev bool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}

		var t *template.Template = tmpl
		var err error

		// If in dev mode, re-parse the template on every request.
		if dev {
			t, err = template.ParseFiles("templates/index.html")
			if err != nil {
				http.Error(w, "Internal Server Error", http.StatusInternalServerError)
				log.Printf("Ошибка парсинга шаблона: %v", err)
				return
			}
		}

		err = t.Execute(w, nil)
		if err != nil {
			// This error is more likely to happen in dev mode if the template is broken
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			log.Printf("Ошибка выполнения шаблона: %v", err)
		}
	}
}

// --- API обработчики ---

type apiRequest struct {
	Input string `json:"input"`
}

type apiResponse struct {
	Output string `json:"output"`
	Error  string `json:"error,omitempty"`
}

func writeJSON(w http.ResponseWriter, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(data)
}

// Base64
func base64EncodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	output := base64.StdEncoding.EncodeToString([]byte(req.Input))
	writeJSON(w, apiResponse{Output: output})
}

func base64DecodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	data, err := base64.StdEncoding.DecodeString(req.Input)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Invalid base64: " + err.Error()})
		return
	}
	writeJSON(w, apiResponse{Output: string(data)})
}

// PHP Serialize — ИСПРАВЛЕНО
func phpSerializeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	var data interface{}
	if err := json.Unmarshal([]byte(req.Input), &data); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON: " + err.Error()})
		return
	}
	serialized, err := phpserialize.Marshal(data, nil)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Serialization error: " + err.Error()})
		return
	}
	writeJSON(w, apiResponse{Output: string(serialized)})
}

func phpUnserializeHandler(w http.ResponseWriter, r *http.Request) {
	defer func() {
		if err := recover(); err != nil {
			log.Printf("Recovered from panic in phpUnserializeHandler: %v", err)
			writeJSON(w, apiResponse{Error: "Failed to unserialize: input string is severely malformed or caused a panic."})
		}
	}()

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	processedInput := strings.ReplaceAll(req.Input, "\\\"", "\"")
	inputBytes := []byte(processedInput)

	var decoded interface{}
	var err error

	if len(inputBytes) == 0 {
		err = errors.New("empty input")
	} else {
		switch inputBytes[0] {
		case 'a', 'O':
			var m map[interface{}]interface{}
			err = phpserialize.Unmarshal(inputBytes, &m)
			decoded = m
		case 's':
			var s string
			err = phpserialize.Unmarshal(inputBytes, &s)
			decoded = s
		case 'i':
			var i int64
			err = phpserialize.Unmarshal(inputBytes, &i)
			decoded = i
		case 'd':
			var f float64
			err = phpserialize.Unmarshal(inputBytes, &f)
			decoded = f
		case 'b':
			var b bool
			err = phpserialize.Unmarshal(inputBytes, &b)
			decoded = b
		case 'N':
			err = phpserialize.UnmarshalNil(inputBytes)
			decoded = nil
		default:
			err = errors.New("unsupported or invalid php serialize format")
		}
	}

	if err != nil {
		writeJSON(w, apiResponse{Error: "Unserialize error: " + err.Error()})
		return
	}
	// Преобразуем map[interface{}]interface{} в map[string]interface{} для JSON
	jsonData := convertPHPValueToJSON(decoded)
	pretty, err := json.MarshalIndent(jsonData, "", "  ")
	if err != nil {
		writeJSON(w, apiResponse{Error: "JSON marshal error: " + err.Error()})
		return
	}
	writeJSON(w, apiResponse{Output: string(pretty)})
}

func phpUnserializeFixHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	// Шаг 1: Нормализация - убираем пробелы и нормализуем переносы строк
	normalizedInput := strings.TrimSpace(req.Input)
	normalizedInput = strings.ReplaceAll(normalizedInput, "\r\n", "\n")

	// Регулярное выражение для поиска строк в формате s:size:"value";
	// Оно корректно обрабатывает экранированные кавычки внутри строки.
	re := regexp.MustCompile(`s:(\d+):"((?:\\.|[^"\\])*)";`)

	// Заменяем каждую найденную строку, пересчитывая ее длину
	fixedString := re.ReplaceAllStringFunc(normalizedInput, func(match string) string {
		parts := re.FindStringSubmatch(match)
		if len(parts) < 3 {
			return match // Не должно случиться, но для безопасности
		}

		strContent := parts[2]
		correctLen := len(strContent)

		return fmt.Sprintf(`s:%d:"%s";`, correctLen, strContent)
	})

	// Шаг 3: Балансировка скобок (для обработки усеченных массивов/объектов)
	openBraces := strings.Count(fixedString, "{")
	closeBraces := strings.Count(fixedString, "}")
	if openBraces > closeBraces {
		fixedString += strings.Repeat("}", openBraces-closeBraces)
	}

	// Попытка №2: если ошибка "can not consume", обрезаем мусор в конце
	var tempDecoded interface{}
	err := phpserialize.Unmarshal([]byte(fixedString), &tempDecoded)
	if err != nil && strings.Contains(err.Error(), "can not consume type") {
		lastSemicolon := strings.LastIndex(fixedString, ";")
		lastBrace := strings.LastIndex(fixedString, "}")

		cutOffPoint := -1
		if lastSemicolon > cutOffPoint {
			cutOffPoint = lastSemicolon
		}
		if lastBrace > cutOffPoint {
			cutOffPoint = lastBrace
		}

		if cutOffPoint != -1 && cutOffPoint+1 < len(fixedString) {
			fixedString = fixedString[:cutOffPoint+1]
		}
	}

	// После исправления, передаем строку в обычный обработчик десериализации
	// Создаем "фиктивный" запрос и тело запроса
	fixedReqBody := apiRequest{Input: fixedString}
	jsonBody, _ := json.Marshal(fixedReqBody)

	// Передаем в существующий handler, подменяя тело запроса
	r.Body = http.MaxBytesReader(w, r.Body, int64(len(jsonBody)))
	r.Body = &closingBuffer{strings.NewReader(string(jsonBody))}

	phpUnserializeHandler(w, r)
}

func phpArrayToJSONHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON request body"})
		return
	}

	// Ensure the input is terminated correctly for `eval`
	phpCode := strings.TrimSpace(req.Input)
	if !strings.HasSuffix(phpCode, ";") {
		phpCode += ";"
	}

	// Use `eval` with `return` to get the array, then json_encode it.
	// Reading from stdin is safer than passing directly in the command.
	cmd := exec.Command("php", "-r", `$array = eval("return " . file_get_contents("php://stdin") . ";"); echo json_encode($array, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);`)
	cmd.Stdin = strings.NewReader(phpCode)

	var out bytes.Buffer
	var stderr bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = &stderr

	err := cmd.Run()
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to execute PHP: " + stderr.String()})
		return
	}

	// Check if the output is valid JSON before sending
	var js interface{}
	if err := json.Unmarshal(out.Bytes(), &js); err != nil {
		writeJSON(w, apiResponse{Error: "PHP script produced invalid JSON: " + stderr.String()})
		return
	}

	writeJSON(w, apiResponse{Output: out.String()})
}

func jsonToPHPArrayHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON request body"})
		return
	}

	var data interface{}
	if err := json.Unmarshal([]byte(req.Input), &data); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON input: " + err.Error()})
		return
	}

	phpArrayStr, err := convertToPHPArrayString(data, 0)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Conversion error: " + err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: phpArrayStr})
}

func xmlToJsonHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON request body"})
		return
	}

	m, err := mxj.NewMapXml([]byte(req.Input))
	if err != nil {
		writeJSON(w, apiResponse{Error: "Invalid XML: " + err.Error()})
		return
	}

	jsonBytes, err := m.JsonIndent("", "  ")
	if err != nil {
		writeJSON(w, apiResponse{Error: "JSON conversion error: " + err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: string(jsonBytes)})
}

func jsonToXmlHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON request body"})
		return
	}

	m, err := mxj.NewMapJson([]byte(req.Input))
	if err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON: " + err.Error()})
		return
	}

	xmlBytes, err := m.XmlIndent("", "  ")
	if err != nil {
		writeJSON(w, apiResponse{Error: "XML conversion error: " + err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: string(xmlBytes)})
}

func convertToPHPArrayString(data interface{}, indentLevel int) (string, error) {
	indent := strings.Repeat("    ", indentLevel)
	switch v := data.(type) {
	case map[string]interface{}:
		var sb strings.Builder
		sb.WriteString("[\n")
		isFirst := true
		for key, value := range v {
			if !isFirst {
				sb.WriteString(",\n")
			}
			isFirst = false
			valStr, err := convertToPHPArrayString(value, indentLevel+1)
			if err != nil {
				return "", err
			}
			sb.WriteString(fmt.Sprintf("%s    '%s' => %s", indent, key, valStr))
		}
		sb.WriteString(fmt.Sprintf("\n%s]", indent))
		return sb.String(), nil

	case []interface{}:
		// Check if it's an associative array (map) in disguise
		isAssoc := false
		if len(v) > 0 {
			if _, ok := v[0].(map[string]interface{}); ok {
				// Simple check, not foolproof. Assume associative if first element is an object.
			}
		}
		// For simplicity, treating all JSON arrays as non-associative PHP arrays.
		// A more complex implementation could check keys if they were integers 0, 1, 2...
		_ = isAssoc

		var sb strings.Builder
		sb.WriteString("[\n")
		for i, value := range v {
			valStr, err := convertToPHPArrayString(value, indentLevel+1)
			if err != nil {
				return "", err
			}
			sb.WriteString(fmt.Sprintf("%s    %s", indent, valStr))
			if i < len(v)-1 {
				sb.WriteString(",\n")
			}
		}
		sb.WriteString(fmt.Sprintf("\n%s]", indent))
		return sb.String(), nil

	case string:
		return "'" + strings.ReplaceAll(v, "'", "\\'") + "'", nil
	case float64:
		// Check if it's an integer
		if v == float64(int64(v)) {
			return fmt.Sprintf("%d", int64(v)), nil
		}
		return fmt.Sprintf("%f", v), nil
	case bool:
		if v {
			return "true", nil
		}
		return "false", nil
	case nil:
		return "null", nil
	default:
		return "", fmt.Errorf("unsupported data type: %T", v)
	}
}

// Вспомогательная структура для подмены тела запроса
type closingBuffer struct {
	*strings.Reader
}

func (cb *closingBuffer) Close() error {
	return nil
}

// convertPHPValueToJSON рекурсивно заменяет map[interface{}]interface{} на map[string]interface{}
func convertPHPValueToJSON(v interface{}) interface{} {
	switch x := v.(type) {
	case map[interface{}]interface{}:
		m := make(map[string]interface{})
		for k, v2 := range x {
			ks := fmt.Sprintf("%v", k)
			m[ks] = convertPHPValueToJSON(v2)
		}
		return m
	case map[string]interface{}:
		m := make(map[string]interface{})
		for k, v2 := range x {
			m[k] = convertPHPValueToJSON(v2)
		}
		return m
	case []interface{}:
		a := make([]interface{}, len(x))
		for i, v2 := range x {
			a[i] = convertPHPValueToJSON(v2)
		}
		return a
	default:
		return v
	}
}

// JSON
func jsonPrettyHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	var data interface{}
	if err := json.Unmarshal([]byte(req.Input), &data); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON: " + err.Error()})
		return
	}
	pretty, err := json.MarshalIndent(data, "", "  ")
	if err != nil {
		writeJSON(w, apiResponse{Error: "JSON marshal error: " + err.Error()})
		return
	}
	writeJSON(w, apiResponse{Output: string(pretty)})
}

func jsonMinifyHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	var data interface{}
	if err := json.Unmarshal([]byte(req.Input), &data); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON: " + err.Error()})
		return
	}
	compact, err := json.Marshal(data)
	if err != nil {
		writeJSON(w, apiResponse{Error: "JSON marshal error: " + err.Error()})
		return
	}
	writeJSON(w, apiResponse{Output: string(compact)})
}

func jsonValidateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON request body"})
		return
	}
	var data interface{}
	if err := json.Unmarshal([]byte(req.Input), &data); err != nil {
		writeJSON(w, apiResponse{Error: "Ошибка валидации: " + err.Error()})
		return
	}
	writeJSON(w, apiResponse{Output: "JSON синтаксически корректен."})
}

// URL
func urlEncodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	output := url.QueryEscape(req.Input)
	writeJSON(w, apiResponse{Output: output})
}

func urlDecodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	output, err := url.QueryUnescape(req.Input)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Invalid URL encoding: " + err.Error()})
		return
	}
	writeJSON(w, apiResponse{Output: output})
}

// Hash
func hashHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req struct {
		Input string `json:"input"`
		Type  string `json:"type"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	var output string
	switch strings.ToLower(req.Type) {
	case "md5":
		output = fmt.Sprintf("%x", md5.Sum([]byte(req.Input)))
	case "sha1":
		output = fmt.Sprintf("%x", sha1.Sum([]byte(req.Input)))
	case "sha256":
		output = fmt.Sprintf("%x", sha256.Sum256([]byte(req.Input)))
	default:
		writeJSON(w, apiResponse{Error: "Unsupported hash type"})
		return
	}
	writeJSON(w, apiResponse{Output: output})
}

// Timestamp
func timestampToTimeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	ts, err := strconv.ParseInt(req.Input, 10, 64)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Invalid timestamp: " + err.Error()})
		return
	}
	t := time.Unix(ts, 0).UTC()
	output := t.Format(time.RFC3339)
	writeJSON(w, apiResponse{Output: output})
}

type timestampManipulateRequest struct {
	Input     string `json:"input"`
	Value     int    `json:"value"`
	Unit      string `json:"unit"`
	Operation string `json:"operation"`
}

func timestampManipulateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req timestampManipulateRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	var t time.Time
	// Попытаемся распарсить как timestamp
	ts, err := strconv.ParseInt(req.Input, 10, 64)
	if err == nil {
		t = time.Unix(ts, 0)
	} else {
		// Если не получилось, пытаемся распарсить как строку даты
		formats := []string{
			time.RFC3339,
			"2006-01-02 15:04:05",
			"2006-01-02",
		}
		var parseErr error
		for _, f := range formats {
			t, parseErr = time.ParseInLocation(f, req.Input, time.UTC)
			if parseErr == nil {
				break
			}
		}
		if parseErr != nil {
			writeJSON(w, apiResponse{Error: "Invalid input format. Use timestamp, RFC3339, or YYYY-MM-DD HH:MM:SS"})
			return
		}
	}

	value := req.Value
	if req.Operation == "subtract" {
		value = -value
	}

	switch req.Unit {
	case "seconds":
		t = t.Add(time.Duration(value) * time.Second)
	case "minutes":
		t = t.Add(time.Duration(value) * time.Minute)
	case "hours":
		t = t.Add(time.Duration(value) * time.Hour)
	case "days":
		t = t.AddDate(0, 0, value)
	case "weeks":
		t = t.AddDate(0, 0, value*7)
	case "months":
		t = t.AddDate(0, value, 0)
	case "years":
		t = t.AddDate(value, 0, 0)
	default:
		writeJSON(w, apiResponse{Error: "Invalid unit"})
		return
	}

	response := struct {
		Timestamp int64  `json:"timestamp"`
		Output    string `json:"output"`
		Error     string `json:"error,omitempty"`
	}{
		Timestamp: t.Unix(),
		Output:    fmt.Sprintf("%d\n%s", t.Unix(), t.UTC().Format(time.RFC3339)),
	}
	writeJSON(w, response)
}

func timeToTimestampHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	formats := []string{
		time.RFC3339,
		"2006-01-02 15:04:05",
		"2006-01-02",
	}
	var t time.Time
	var err error
	for _, f := range formats {
		t, err = time.Parse(f, req.Input)
		if err == nil {
			break
		}
	}
	if err != nil {
		writeJSON(w, apiResponse{Error: "Invalid time format. Use RFC3339 or YYYY-MM-DD HH:MM:SS"})
		return
	}
	output := strconv.FormatInt(t.Unix(), 10)
	writeJSON(w, apiResponse{Output: output})
}

// --- Новые обработчики ---

// JWT Decode
func jwtDecodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req struct {
		Input  string `json:"input"`
		Secret string `json:"secret"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	tokenString := req.Input
	if tokenString == "" {
		writeJSON(w, apiResponse{Error: "Empty JWT token"})
		return
	}

	var signatureStatus string
	var token *jwt.Token
	var err error

	// 1. Попытка верификации, если есть секрет
	if req.Secret != "" {
		token, err = jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			// Проверка метода подписи
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
			}
			return []byte(req.Secret), nil
		})

		if err == nil {
			signatureStatus = "Signature Verified"
		} else if ve, ok := err.(*jwt.ValidationError); ok {
			if ve.Errors&jwt.ValidationErrorSignatureInvalid != 0 {
				signatureStatus = "Signature Invalid"
				// Не выходим, так как все равно хотим показать содержимое
			} else {
				// Другие ошибки валидации (например, истекший срок)
				signatureStatus = "Token Invalid: " + err.Error()
			}
		} else {
			signatureStatus = "Token Error: " + err.Error()
		}
	}

	// 2. Если токен еще не распарсен (не было секрета или была ошибка подписи),
	// парсим без верификации, чтобы показать содержимое.
	if token == nil {
		token, _, _ = new(jwt.Parser).ParseUnverified(tokenString, jwt.MapClaims{})
		if signatureStatus == "" {
			signatureStatus = "Verification skipped (no secret provided)"
		}
	}

	if token == nil {
		writeJSON(w, apiResponse{Error: "Invalid JWT token format"})
		return
	}

	headerJSON, _ := json.MarshalIndent(token.Header, "", "  ")
	claimsJSON, _ := json.MarshalIndent(token.Claims, "", "  ")

	output := fmt.Sprintf("Header:\n%s\n\nPayload:\n%s\n\nSignature: %s", string(headerJSON), string(claimsJSON), signatureStatus)
	writeJSON(w, apiResponse{Output: output})
}

// JWT Encode
func jwtEncodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req struct {
		Payload   string `json:"payload"`
		Secret    string `json:"secret"`
		Algorithm string `json:"algorithm"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON: " + err.Error()})
		return
	}

	// 1. Парсинг Payload
	var claims jwt.MapClaims
	if err := json.Unmarshal([]byte(req.Payload), &claims); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid Payload JSON: " + err.Error()})
		return
	}

	// 2. Выбор алгоритма
	var signingMethod jwt.SigningMethod
	switch req.Algorithm {
	case "HS256":
		signingMethod = jwt.SigningMethodHS256
	case "HS384":
		signingMethod = jwt.SigningMethodHS384
	case "HS512":
		signingMethod = jwt.SigningMethodHS512
	default:
		writeJSON(w, apiResponse{Error: "Unsupported algorithm. Use HS256, HS384, or HS512."})
		return
	}

	// 3. Создание токена
	token := jwt.NewWithClaims(signingMethod, claims)

	// 4. Подпись токена
	tokenString, err := token.SignedString([]byte(req.Secret))
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to sign token: " + err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: tokenString})
}

// UUID Generate
func uuidGenerateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	newUUID := uuid.New().String()
	writeJSON(w, apiResponse{Output: newUUID})
}

// HTML Encode/Decode
func htmlEncodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	output := html.EscapeString(req.Input)
	writeJSON(w, apiResponse{Output: output})
}

func htmlDecodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	output := html.UnescapeString(req.Input)
	writeJSON(w, apiResponse{Output: output})
}

func slugifyHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	output := slug.Make(req.Input)
	writeJSON(w, apiResponse{Output: output})
}

// HMAC Generate
func hmacGenerateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req struct {
		Input  string `json:"input"`
		Secret string `json:"secret"`
		Type   string `json:"type"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	var mac hash.Hash
	switch strings.ToLower(req.Type) {
	case "sha1":
		mac = hmac.New(sha1.New, []byte(req.Secret))
	case "sha256":
		mac = hmac.New(sha256.New, []byte(req.Secret))
	case "sha512":
		mac = hmac.New(sha512.New, []byte(req.Secret))
	default:
		writeJSON(w, apiResponse{Error: "Unsupported HMAC type"})
		return
	}

	mac.Write([]byte(req.Input))
	expectedMAC := mac.Sum(nil)
	output := hex.EncodeToString(expectedMAC)
	writeJSON(w, apiResponse{Output: output})
}

// --- Color Converter ---

type colorOutput struct {
	Hex string `json:"hex"`
	Rgb string `json:"rgb"`
	Hsl string `json:"hsl"`
}

func colorConvertHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	rVal, gVal, bVal, err := parseColor(req.Input)
	if err != nil {
		writeJSON(w, apiResponse{Error: err.Error()})
		return
	}

	h, s, l := rgbToHsl(rVal, gVal, bVal)

	output := fmt.Sprintf("HEX: #%02x%02x%02x\nRGB: rgb(%d, %d, %d)\nHSL: hsl(%.0f, %.0f%%, %.0f%%)",
		rVal, gVal, bVal, rVal, gVal, bVal, h, s*100, l*100)

	writeJSON(w, apiResponse{Output: output})
}

func keccak256Handler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}
	hash := crypto.Keccak256Hash([]byte(req.Input))
	writeJSON(w, apiResponse{Output: hash.Hex()})
}

func mnemonicGenerateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	lengthStr := r.URL.Query().Get("length")
	if lengthStr == "" {
		lengthStr = "128"
	}

	length, err := strconv.Atoi(lengthStr)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Invalid length parameter. It must be an integer."})
		return
	}

	// Validate the entropy length
	validLengths := []int{128, 160, 192, 224, 256}
	isValid := false
	for _, l := range validLengths {
		if length == l {
			isValid = true
			break
		}
	}
	if !isValid {
		writeJSON(w, apiResponse{Error: "Invalid entropy length. Valid lengths are 128, 160, 192, 224, 256."})
		return
	}

	entropy, err := bip39.NewEntropy(length)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to generate entropy: " + err.Error()})
		return
	}

	mnemonic, err := bip39.NewMnemonic(entropy)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to generate mnemonic: " + err.Error()})
		return
	}

	writeJSON(w, apiResponse{Output: mnemonic})
}

func hdWalletGenerateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req struct {
		Mnemonic string `json:"mnemonic"`
		Password string `json:"password"`
		Path     string `json:"path"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	seed := bip39.NewSeed(req.Mnemonic, req.Password)
	wallet, err := hdwallet.NewFromSeed(seed)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to create wallet from seed: " + err.Error()})
		return
	}

	path, err := hdwallet.ParseDerivationPath(req.Path)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to parse derivation path: " + err.Error()})
		return
	}

	account, err := wallet.Derive(path, false)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to derive account: " + err.Error()})
		return
	}

	address := account.Address.Hex()
	privateKey, err := wallet.PrivateKeyHex(account)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to get private key: " + err.Error()})
		return
	}

	output := fmt.Sprintf("Address: %s\nPrivate Key: %s", address, privateKey)
	writeJSON(w, apiResponse{Output: output})
}

func ethAddressValidateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	if common.IsHexAddress(req.Input) {
		writeJSON(w, apiResponse{Output: "Valid Ethereum address"})
	} else {
		writeJSON(w, apiResponse{Error: "Invalid Ethereum address"})
	}
}

func btcAddressValidateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	_, err := btcutil.DecodeAddress(req.Input, &chaincfg.MainNetParams)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Invalid Bitcoin address: " + err.Error()})
		return
	}
	writeJSON(w, apiResponse{Output: "Valid Bitcoin address"})
}

func ethGasPriceHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	apiKey := os.Getenv("ETHERSCAN_API_KEY")
	if apiKey == "" {
		writeJSON(w, apiResponse{Error: "Etherscan API key is not set. Please set the ETHERSCAN_API_KEY environment variable."})
		return
	}

	resp, err := http.Get("https://api.etherscan.io/v2/api?chainid=1&module=gastracker&action=gasoracle&apikey=" + apiKey)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to fetch gas prices: " + err.Error()})
		return
	}
	defer resp.Body.Close()

	var result struct {
		Status  string          `json:"status"`
		Message string          `json:"message"`
		Result  json.RawMessage `json:"result"`
	}

	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		writeJSON(w, apiResponse{Error: "Failed to parse Etherscan response: " + err.Error()})
		return
	}

	if result.Status != "1" {
		// When the API returns an error, the 'result' field is often a string message.
		// We try to unmarshal it as a string to display it.
		var errorResult string
		if err := json.Unmarshal(result.Result, &errorResult); err == nil {
			writeJSON(w, apiResponse{Error: "Etherscan API error: " + result.Message + " - " + errorResult})
		} else {
			writeJSON(w, apiResponse{Error: "Etherscan API error: " + result.Message})
		}
		return
	}

	var gasPrices struct {
		SafeGasPrice    string `json:"SafeGasPrice"`
		ProposeGasPrice string `json:"ProposeGasPrice"`
		FastGasPrice    string `json:"FastGasPrice"`
	}

	if err := json.Unmarshal(result.Result, &gasPrices); err != nil {
		writeJSON(w, apiResponse{Error: "Failed to parse gas prices from Etherscan response: " + err.Error()})
		return
	}

	output := fmt.Sprintf("Safe: %s Gwei\nPropose: %s Gwei\nFast: %s Gwei", gasPrices.SafeGasPrice, gasPrices.ProposeGasPrice, gasPrices.FastGasPrice)
	writeJSON(w, apiResponse{Output: output})
}

func btcFeeEstimatorHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	resp, err := http.Get("https://mempool.space/api/v1/fees/recommended")
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to fetch fee estimates: " + err.Error()})
		return
	}
	defer resp.Body.Close()

	body, err := ioutil.ReadAll(resp.Body)
	if err != nil {
		writeJSON(w, apiResponse{Error: "Failed to read fee estimate response: " + err.Error()})
		return
	}

	var fees struct {
		FastestFee  int `json:"fastestFee"`
		HalfHourFee int `json:"halfHourFee"`
		HourFee     int `json:"hourFee"`
	}

	if err := json.Unmarshal(body, &fees); err != nil {
		writeJSON(w, apiResponse{Error: "Failed to parse fee estimate response: " + err.Error()})
		return
	}

	output := fmt.Sprintf("Fastest: %d sat/vB\nHalf Hour: %d sat/vB\nHour: %d sat/vB", fees.FastestFee, fees.HalfHourFee, fees.HourFee)
	writeJSON(w, apiResponse{Output: output})
}

func parseColor(colorStr string) (r, g, b uint8, err error) {
	colorStr = strings.ToLower(strings.TrimSpace(colorStr))

	// HEX: #rgb, #rrggbb
	hexRegex := regexp.MustCompile(`^#?([0-9a-f]{3}|[0-9a-f]{6})$`)
	if hexRegex.MatchString(colorStr) {
		hexStr := strings.TrimPrefix(colorStr, "#")
		if len(hexStr) == 3 {
			hexStr = string(hexStr[0]) + string(hexStr[0]) + string(hexStr[1]) + string(hexStr[1]) + string(hexStr[2]) + string(hexStr[2])
		}
		rgb, e := strconv.ParseUint(hexStr, 16, 32)
		if e != nil {
			err = errors.New("invalid hex color")
			return
		}
		r = uint8(rgb >> 16)
		g = uint8((rgb >> 8) & 0xFF)
		b = uint8(rgb & 0xFF)
		return
	}

	// RGB: rgb(r, g, b)
	rgbRegex := regexp.MustCompile(`^rgb\((\d+),\s*(\d+),\s*(\d+)\)$`)
	if matches := rgbRegex.FindStringSubmatch(colorStr); len(matches) == 4 {
		rInt, _ := strconv.Atoi(matches[1])
		gInt, _ := strconv.Atoi(matches[2])
		bInt, _ := strconv.Atoi(matches[3])
		r, g, b = uint8(rInt), uint8(gInt), uint8(bInt)
		return
	}

	// HSL: hsl(h, s%, l%)
	hslRegex := regexp.MustCompile(`^hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)$`)
	if matches := hslRegex.FindStringSubmatch(colorStr); len(matches) == 4 {
		h, _ := strconv.ParseFloat(matches[1], 64)
		s, _ := strconv.ParseFloat(matches[2], 64)
		l, _ := strconv.ParseFloat(matches[3], 64)
		r, g, b = hslToRgb(h, s/100, l/100)
		return
	}

	err = errors.New("unrecognized color format, use hex (#RRGGBB), rgb(r,g,b) or hsl(h,s%,l%)")
	return
}

func rgbToHsl(r, g, b uint8) (h, s, l float64) {
	fr, fg, fb := float64(r)/255, float64(g)/255, float64(b)/255
	max := math.Max(math.Max(fr, fg), fb)
	min := math.Min(math.Min(fr, fg), fb)
	l = (max + min) / 2
	if max == min {
		h, s = 0, 0
	} else {
		d := max - min
		if l > 0.5 {
			s = d / (2 - max - min)
		} else {
			s = d / (max + min)
		}
		switch max {
		case fr:
			h = (fg - fb) / d
			if fg < fb {
				h += 6
			}
		case fg:
			h = (fb-fr)/d + 2
		case fb:
			h = (fr-fg)/d + 4
		}
		h *= 60
	}
	return
}

func hslToRgb(h, s, l float64) (r, g, b uint8) {
	var fr, fg, fb float64
	if s == 0 {
		fr, fg, fb = l, l, l
	} else {
		hue2rgb := func(p, q, t float64) float64 {
			if t < 0 {
				t += 1
			}
			if t > 1 {
				t -= 1
			}
			if t < 1.0/6.0 {
				return p + (q-p)*6*t
			}
			if t < 1.0/2.0 {
				return q
			}
			if t < 2.0/3.0 {
				return p + (q-p)*(2.0/3.0-t)*6
			}
			return p
		}
		var q float64
		if l < 0.5 {
			q = l * (1 + s)
		} else {
			q = l + s - l*s
		}
		p := 2*l - q
		h /= 360
		fr = hue2rgb(p, q, h+1.0/3.0)
		fg = hue2rgb(p, q, h)
		fb = hue2rgb(p, q, h-1.0/3.0)
	}
	r = uint8(math.Round(fr * 255))
	g = uint8(math.Round(fg * 255))
	b = uint8(math.Round(fb * 255))
	return
}

func ipSubnetCalculateHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req apiRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, apiResponse{Error: "Invalid JSON"})
		return
	}

	input := strings.TrimSpace(req.Input)
	if input == "" {
		writeJSON(w, apiResponse{Error: "Input cannot be empty"})
		return
	}

	var output string
	var err error

	// Try to parse as CIDR (subnet)
	_, ipnet, err := net.ParseCIDR(input)
	if err == nil {
		// Input is a valid CIDR, list IPs in subnet
		output, err = listIPsInSubnet(ipnet)
		if err != nil {
			writeJSON(w, apiResponse{Error: err.Error()})
			return
		}
	} else {
		// Try to parse as a single IP address
		ip := net.ParseIP(input)
		if ip != nil {
			// Input is a valid IP, find its subnet (e.g., /24)
			output = findSubnetForIP(ip)
		} else {
			writeJSON(w, apiResponse{Error: "Invalid IP address or CIDR subnet"})
			return
		}
	}

	writeJSON(w, apiResponse{Output: output})
}

// Helper function to list IPs in a subnet
func listIPsInSubnet(ipnet *net.IPNet) (string, error) {
	var ips []string
	ip := ipnet.IP.Mask(ipnet.Mask)
	for ip := ip.Mask(ipnet.Mask); ipnet.Contains(ip); inc(ip) {
		ips = append(ips, ip.String())
		if len(ips) > 1024 && ipnet.Mask.String() != net.CIDRMask(32, 32).String() { // Limit for very large subnets to prevent OOM, but allow /32
			return "Subnet is too large. Showing first 1024 IPs. Please specify a smaller subnet.", nil
		}
	}
	return strings.Join(ips, "\n"), nil
}

// Helper function to increment IP address
func inc(ip net.IP) {
	for i := len(ip) - 1; i >= 0; i-- {
		ip[i]++
		if ip[i] > 0 {
			break
		}
	}
}

// Helper function to find subnet for an IP
func findSubnetForIP(ip net.IP) string {
	if ip.To4() != nil {
		// For IPv4, assume /24 by default for a given IP
		mask := net.CIDRMask(24, 32)
		network := ip.Mask(mask)
		return fmt.Sprintf("%s/%d", network.String(), 24)
	} else if ip.To16() != nil {
		// For IPv6, assume /64 by default
		mask := net.CIDRMask(64, 128)
		network := ip.Mask(mask)
		return fmt.Sprintf("%s/%d", network.String(), 64)
	}
	return "Invalid IP format"
}
