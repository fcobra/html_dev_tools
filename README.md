# HTML Dev Tools: A Comprehensive Web-Based Toolkit for Developers

**HTML Dev Tools** is a powerful, self-hosted web application built with **Go (Golang)** and JavaScript, designed to be an indispensable **toolkit for software developers, data engineers, and anyone working with text, data, and web technologies.** This repository provides a versatile suite of utilities for common development tasks, ranging from **text manipulation, data conversion, and cryptography to specialized blockchain operations and API testing.**

**Easily deployable and runnable directly from your console as a Go application**, HTML Dev Tools offers a local, privacy-focused environment for handling sensitive data without relying on external online services. It's perfect for developers looking for efficient **offline data processing tools, text utilities, and web development helpers.**

## Why HTML Dev Tools?

*   **Self-Hosted & Privacy-Focused:** Run it locally on your machine.
*   **Go-Powered Backend:** Fast, efficient, and reliable server-side operations.
*   **Rich UI/UX:** Intuitive web interface for a seamless experience.
*   **Extensive Toolset:** A wide array of tools covering various development needs.
*   **Console-Friendly Deployment:** Simple `go run` or `make run` commands get you started quickly.

## Features

The application includes a wide array of tools organized into several categories:

### Text & Data Manipulation
-   **Case Converter**: Converts text between camelCase, PascalCase, snake_case, and kebab-case.
-   **Text Highlighter**: Highlights specified keywords in a block of text.
-   **Text Diff**: Compares two blocks of text and highlights the differences.
-   **Encoding Fixer**: Attempts to fix mojibake (garbled text) by converting between common encodings like Windows-1251 and UTF-8.
-   **CSV Formatter**: Renders CSV data as a clean, readable table.

### Generators
-   **UUID Generator**: Generates Version 4 UUIDs.
-   **HMAC Generator**: Generates HMAC signatures using SHA1, SHA256, or SHA512.
-   **Lorem Ipsum Generator**: Creates placeholder text of a specified length.
-   **Hash Generator**: Computes MD5, SHA1, and SHA256 hashes of a string.
-   **Password Generator**: Generates strong, customizable passwords and shows their strength.
-   **Bcrypt Hash Generator/Validator**: Generates and validates Bcrypt hashes.
-   **Cron Expression Generator**: Helps build cron job expressions.

### Converters
-   **Data Obfuscator**: Anonymizes sensitive data in a text or JSON block by replacing it with fake data (e.g., emails, phone numbers).
-   **JSON to Code**: Converts a JSON object into struct/class definitions for Go, TypeScript, and Python.
-   **Base64 Converter**: Encodes and decodes strings using Base64.
-   **PHP Serialize/Unserialize**: Serializes JSON to a PHP array and unserializes PHP serialized strings to JSON, with a "fix" option for broken strings.
-   **Timestamp Converter**: Converts between Unix timestamps and human-readable dates, and allows for date manipulation.
-   **Unit Converter**: Converts between different units of length, weight, temperature, area, volume, and speed.
-   **Number Base Converter**: Converts numbers between Decimal, Hexadecimal, Binary, and Octal systems.

### HTTP
-   **URL Encode/Decode**: Encodes or decodes URL strings.
-   **HTML Entities**: Encodes or decodes HTML entities.
-   **"Slug" URL Generator**: Creates a URL-friendly slug from a string.
-   **WebSocket Client**: A simple client to connect to a WebSocket server, send messages, and view real-time logs.

### Graphics
-   **Color Converter**: Converts colors between HEX, RGB, and HSL formats, featuring a visual color wheel.
-   **Image to Base64**: Converts an image file to a Base64 Data URL.
-   **SVG Tools**: Optimizes SVG code and converts it to a Data URI.
-   **QR Code Generator**: Generates a QR code from a given text or URL.

### Structured Data Tools
-   **JSON Formatter/Minifier/Validator**: Beautifies, minifies, and validates JSON data.
-   **YAML <=> JSON Converter**: Converts data between YAML and JSON formats.
-   **XML <=> JSON Converter**: Converts data between XML and JSON formats.
-   **CSV <=> JSON Converter**: Converts data between CSV and JSON formats.
-   **PHP Array <=> JSON Converter**: Converts between a PHP array and a JSON object.

### Text Parser
-   **Rule-Based Data Extraction**: A powerful tool for parsing structured or semi-structured text. Users can define a hierarchy of rules (using RegExp, Split, Chars, or Lines) to extract specific data into a table.
-   **Templating**: Parsing rule configurations can be saved, loaded, imported, and exported, allowing for the reuse of complex parsing logic.
-   **Data Export**: The extracted data can be exported as a JSON or CSV file.

### SQL
-   **Simple SQL Constructor**: Helps build basic SQL queries (SELECT, INSERT, UPDATE, DELETE).

### Testers
-   **JWT Encoder/Decoder**: Decodes and verifies JWTs, or generates new ones.
-   **RegEx Tester**: Tests JavaScript regular expressions against a string.
-   **Credit Card Validator/Generator**: Validates credit card numbers using the Luhn algorithm and generates test numbers.
-   **SemVer Validator**: Validates if a version string conforms to the Semantic Versioning standard.

### Blockchain
-   **Ethereum**:
    -   **Keccak-256 Hash**: Computes the Keccak-256 hash of a string.
    -   **Mnemonic Phrase Generator**: Creates new BIP39 mnemonic phrases.
    -   **HD Wallet Path Builder**: Constructs a BIP44 derivation path.
    -   **HD Wallet Address Generator**: Generates an address from a mnemonic and derivation path.
    -   **Address Validator**: Checks if an address is a valid Ethereum address.
    -   **Gas Price Estimator**: Fetches current gas prices from Etherscan.
-   **Bitcoin**:
    -   **Wallet Generator**: Creates a new Bitcoin wallet (Legacy, SegWit, or Bech32).
    -   **Address Validator**: Checks if an address is a valid Bitcoin address.
    -   **Fee Estimator**: Fetches current transaction fee estimates.

## Getting Started

### Prerequisites
-   Go (version 1.18 or higher)
-   Make (optional, for using the Makefile)
-   PHP (for PHP array conversion tools)

### Installation & Running

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd html_dev_tools/app
    ```

2.  **Install dependencies:**
    This command will download the necessary Go modules.
    ```bash
    make install
    ```

3.  **Set up environment variables (optional):**
    Some tools, like the Ethereum Gas Price Estimator, require API keys. Copy the example `.env` file and add your keys.
    ```bash
    cp .example.env .env
    ```
    Then edit `.env` and add your `ETHERSCAN_API_KEY`.

4.  **Run the application:**

    -   **For development (with hot-reloading for templates):**
        ```bash
        make run-dev
        ```
        The server will start on `http://localhost:8080` by default.

    -   **For production:**
        This builds a binary and runs it.
        ```bash
        make run
        ```

    The application will be accessible at `http://localhost:8080`. You can change the port by setting the `PORT` environment variable (e.g., `PORT=8888 make run-dev`).

## Makefile Commands

The `Makefile` provides several commands for convenience:

-   `make all`: (Default) Builds the application.
-   `make build`: Compiles the Go code and creates an executable file named `app`.
-   `make run`: Builds and runs the application.
-   `make run-dev`: Runs the application in development mode with template hot-reloading.
-   `make install`: Installs Go module dependencies.
-   `make clean`: Removes the built executable.
-   `make fmt`: Formats the Go source code.
-   `make kill-server`: Attempts to find and kill the process running on the specified `PORT`.
