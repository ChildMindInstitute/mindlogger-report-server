# mindlogger-report-server

Server for MindLogger PDF reports

## Requirements

- Node >= 26

## Installation

### Install dependencies

```sh
npm install
```

fontconfig

```sh
sudo apt-get install libfontconfig
sudo yum install fontconfig
```

### Configure environment variables and folders

```sh
cp env.example .env
mkdir keys
mkdir outputs
```

| Key                    | Default value | Description                                                                                             |
| ---------------------- | ------------- | ------------------------------------------------------------------------------------------------------- |
| PORT                   | 3000          | Port server will listen to requests                                                                     |
| KEYS_FOLDER            | keys          | Folder in local storage with keys                                                                       |
| OUTPUTS_FOLDER         | os.tmpdir()   | Folder in local storage to temporary store generated PDF                                                |
| BUILD_VERSION          | null          | Version of report server                                                                                |
| AWS_KMS_KEY_ID         | null          | AWS KMS Key id used to crypt applet password in database, if null password will be stored as plain text |
| AWS_REGION             | us-east-1     | AWS region of KMS Key                                                                                   |
| LAUNCHDARKLY_CLIENT_ID | env-key       | LaunchDarkly client ID                                                                                  |

### AWS KMS

The report server utilizes an AWS KMS key to encrypt and decrypt applet passwords in the database. If the AWS_KMS_KEY_ID environment variable is missing, this feature will be disabled.

Additionally, backward compatibility with existing plaintext passwords is maintained, so only new applet passwords will be encrypted. To ensure this compatibility, all encrypted passwords stored in the database will be prefixed with 'ENC\_'.

### Generate keys and create database

```sh
cd keys
openssl genpkey -algorithm rsa -pkeyopt rsa_keygen_bits:4096 -out private.pem
openssl rsa -in private.pem -pubout -out public
sqlite3 passwords "VACUUM;"
```

After running those commands you will have 3 files:

```
passwords
private.pem
public
```

The server public key will be in `keys/public`.

The Docker container user will need permissions to:

- Read `keys/private.pem`
- Read and write `keys`
- Read and write `keys/passwords`

### Start the app

```sh
npm run start
```

open <http://localhost:3000>

## Docker instruction

### Build the image first

```sh
docker build -t mindlogger-report-server:latest .
```

### Run the image

This depends on `keys` from [Generate keys and create database](#generate-keys-and-create-database).

```sh
docker run -d \
-v "./keys:/app/keys" \
-p "3000:3000" \
--name mindlogger-report-server \
mindlogger-report-server:latest
```

If admin is run with the Vite dev server consider mapping a different port to avoid conflict, e.g.:

```sh
docker run -d \
-v "./keys:/app/keys" \
-p "8001:3000" \
--name mindlogger-report-server \
mindlogger-report-server:latest
```

If backend is run with Docker on the same local machine consider running report server on the backend's network, e.g.:

```sh
docker run -d \
-v "./keys:/app/keys" \
-p "8001:3000" \
--network mindlogger-backend-refactor_default \
--name mindlogger-report-server \
mindlogger-report-server:latest
```

Both browser and backend connect to report server, so make sure network and firewall config allows both connections.

## Troubleshooting

### Python distutils missing

```sh
# Try:
pip install setuptools
# or:
brew install python-setuptools
```

### npm native modules fail to build

Sometimes a clean install of command line tools is needed on MacOS:

```sh
sudo rm -rf /Library/Developer/CommandLineTools
xcode-select --install
```
