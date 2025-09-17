================
CODE SNIPPETS
================
TITLE: Bootstrap Algorand Node with NodeKit
DESCRIPTION: Gets you up and running with a fresh Algorand node. It installs the Algorand daemon using the local package manager, starts the node, and performs a Fast-Catchup.

SOURCE: https://dev.algorand.co/nodes/nodekit-overview

LANGUAGE: bash
CODE:
```
nodekit bootstrap [flags]

Options:

-h, --help   help for bootstrap

```

--------------------------------

TITLE: Get Wallet Info Examples
DESCRIPTION: Code examples demonstrating how to call the GetWalletInfo API endpoint using various languages and tools.

SOURCE: https://dev.algorand.co/reference/rest-api/kmd

LANGUAGE: curl
CODE:
```
curl -X POST http://localhost/v1/wallet/info \
-H 'Content-Type: application/json' \
-H 'Accept: application/json' \
-H 'X-KMD-API-Token: API_KEY'
```

LANGUAGE: javascript
CODE:
```
const inputBody = '{
"wallet_handle_token": "string"
}';

const headers = {
'Content-Type':'application/json',
'Accept':'application/json',
'X-KMD-API-Token':'API_KEY'
};

fetch('http://localhost/v1/wallet/info',
{
method: 'POST',
body: inputBody,
headers: headers
})
.then(function(res) {
return res.json();
}).then(function(body) {
console.log(body);
});
```

LANGUAGE: ruby
CODE:
```
require 'rest-client'
require 'json'

headers = {
'Content-Type' => 'application/json',
'Accept' => 'application/json',
'X-KMD-API-Token' => 'API_KEY'
}

result = RestClient.post 'http://localhost/v1/wallet/info',
params: {},
headers: headers

p JSON.parse(result)
```

LANGUAGE: python
CODE:
```
import requests

headers = {
'Content-Type': 'application/json',
'Accept': 'application/json',
'X-KMD-API-Token': 'API_KEY'
}

r = requests.post('http://localhost/v1/wallet/info', headers = headers)
print(r.json())
```

LANGUAGE: php
CODE:
```
<?php

require 'vendor/autoload.php';

$headers = array(
'Content-Type' => 'application/json',
'Accept' => 'application/json',
'X-KMD-API-Token' => 'API_KEY',
);

$client = new \GuzzleHttp\Client();

// Define array of request body.
$request_body = array();

try {
    $response = $client->request('POST','http://localhost/v1/wallet/info', array(
        'headers' => $headers,
        'json' => $request_body,
    )
    );
    print_r($response->getBody()->getContents());
}
catch (GuzzleHttp\Exception\BadResponseException $e) {
    // handle exception or api errors.
    print_r($e->getMessage());
}

// ...
?>
```

LANGUAGE: java
CODE:
```
URL obj = new URL("http://localhost/v1/wallet/info");
HttpURLConnection con = (HttpURLConnection) obj.openConnection();
con.setRequestMethod("POST");

int responseCode = con.getResponseCode();

BufferedReader in = new BufferedReader(
    new InputStreamReader(con.getInputStream()));
String inputLine;
StringBuffer response = new StringBuffer();

while ((inputLine = in.readLine()) != null) {
    response.append(inputLine);
}
in.close();

System.out.println(response.toString());
```

LANGUAGE: go
CODE:
```
package main

import (
    "bytes"
    "net/http"
)

func main() {
    headers := map[string][]string{
        "Content-Type": []string{"application/json"},
        "Accept": []string{"application/json"},
        "X-KMD-API-Token": []string{"API_KEY"},
    }

    // Assuming jsonReq is defined elsewhere as a byte slice representing the JSON body
    // For example: jsonReq := []byte(`{"wallet_handle_token": "your_token"}`)
    data := bytes.NewBuffer([]byte{jsonReq})

    req, err := http.NewRequest("POST", "http://localhost/v1/wallet/info", data)
    if err != nil {
        // handle error
    }
    req.Header = headers

    client := &http.Client{}
    resp, err := client.Do(req)
    if err != nil {
        // handle error
    }
    defer resp.Body.Close()

    // ... process response ...
}
```

--------------------------------

TITLE: Nodekit Start Command
DESCRIPTION: Starts the Algorand daemon on the local machine if it is not already running. The daemon can be forcefully started. This operation requires the daemon to be installed on the system.

SOURCE: https://dev.algorand.co/nodes/nodekit-reference/commands

LANGUAGE: APIDOC
CODE:
```
nodekit start [flags]
  -f, --force   forcefully start the node
  -h, --help    help for start
```

--------------------------------

TITLE: Get Account Info (Go net/http)
DESCRIPTION: Go example using the net/http package to make a GET request for account details. Shows setting headers and performing the client request.

SOURCE: https://dev.algorand.co/reference/rest-api/algod

LANGUAGE: go
CODE:
```
package main

import (
	"bytes"
	"net/http"
)

func main() {
	headers := map[string][]string{
		"Accept": []string{"application/json"},
		"X-Algo-API-Token": []string{"API_KEY"},
	}

	data := bytes.NewBuffer([]byte{jsonReq})

	req, err := http.NewRequest("GET", "http://localhost/v2/accounts/{address}", data)
	req.Header = headers

	client := &http.Client{}

	resp, err := client.Do(req)

	// ...
}
```

--------------------------------

TITLE: Start NodeKit User Interface
DESCRIPTION: Starts the NodeKit application, which provides a user interface to monitor the Algorand node's status, including installation, synchronization, and running state. This is also used to generate participation keys once the node is fully synced.

SOURCE: https://dev.algorand.co/nodes/nodekit-quick-start

LANGUAGE: bash
CODE:
```
./nodekit
```

--------------------------------

TITLE: Get Configuration using Go Net/HTTP
DESCRIPTION: Provides a Go example for fetching configuration using the net/http package. It constructs a GET request with headers and executes it.

SOURCE: https://dev.algorand.co/reference/rest-api/algod

LANGUAGE: go
CODE:
```
package main

import (
	"bytes"
	"net/http"
)

func main() {
	headers := map[string][]string{
		"Accept": []string{"application/json"},
		"X-Algo-API-Token": []string{"API_KEY"},
	}

	// Assuming jsonReq is defined elsewhere or not needed for GET
	// data := bytes.NewBuffer([]byte{jsonReq})
	data := bytes.NewBuffer([]byte{})

	req, err := http.NewRequest("GET", "http://localhost/debug/settings/config", data)
	if err != nil {
		// Handle error
	}

	req.Header.Set("Accept", "application/json")
	req.Header.Set("X-Algo-API-Token", "API_KEY")

	client := &http.Client{}

	resp, err := client.Do(req)
	if err != nil {
		// Handle error
	}

	// ... process response ...

}
```

--------------------------------

TITLE: Unmanaged Algorand Node Installation Steps
DESCRIPTION: Steps for installing and managing an Algorand node via the command line without system services. Includes stopping the current node, setting up a new data directory, copying genesis files, starting the node on a new network, and checking its status.

SOURCE: https://dev.algorand.co/nodes/management/switch-networks

LANGUAGE: shell
CODE:
```
cd ~/node
./goal node stop -d data
```

LANGUAGE: shell
CODE:
```
mkdir data_testnet
cp ~/node/genesis/testnet/genesis.json ~/node/data_testnet
```

LANGUAGE: shell
CODE:
```
./goal node start -d ~/node/data_testnet
```

LANGUAGE: shell
CODE:
```
./goal node status -d ~/node/data_testnet
```

--------------------------------

TITLE: Initialize AlgoKit Project
DESCRIPTION: Initializes a new AlgoKit project by guiding the user through template selection via an interactive wizard. This is the primary command for starting any AlgoKit project.

SOURCE: https://dev.algorand.co/algokit/official-algokit-templates

LANGUAGE: cli
CODE:
```
algokit init # This command will start an interactive wizard to select a template
```

--------------------------------

TITLE: Create Wallet: Code Examples
DESCRIPTION: Code examples demonstrating how to create a wallet using the POST /v1/wallet endpoint in various programming languages.

SOURCE: https://dev.algorand.co/reference/rest-api/kmd

LANGUAGE: curl
CODE:
```
curl -X POST http://localhost/v1/wallet \
-H 'Content-Type: application/json' \
-H 'Accept: application/json' \
-H 'X-KMD-API-Token: API_KEY'
```

LANGUAGE: javascript
CODE:
```
const inputBody = '{
"master_derivation_key": [
0
],
"wallet_driver_name": "string",
"wallet_name": "string",
"wallet_password": "string"
}';

const headers = {
'Content-Type':'application/json',
'Accept':'application/json',
'X-KMD-API-Token':'API_KEY'
};

fetch('http://localhost/v1/wallet', 
{
method: 'POST',
body: inputBody,
headers: headers
})

.then(function(res) {
return res.json();
}).then(function(body) {
console.log(body);
});
```

LANGUAGE: ruby
CODE:
```
require 'rest-client'
require 'json'
headers = {
'Content-Type' => 'application/json',
'Accept' => 'application/json',
'X-KMD-API-Token' => 'API_KEY'
}

result = RestClient.post 'http://localhost/v1/wallet',
params: { 
}, headers: headers

p JSON.parse(result)
```

LANGUAGE: python
CODE:
```
import requests

headers = {
'Content-Type': 'application/json',
'Accept': 'application/json',
'X-KMD-API-Token': 'API_KEY'
}

r = requests.post('http://localhost/v1/wallet', headers = headers)
print(r.json())
```

LANGUAGE: php
CODE:
```
require 'vendor/autoload.php';

$headers = array(
'Content-Type' => 'application/json',
'Accept' => 'application/json',
'X-KMD-API-Token' => 'API_KEY',
);

$client = new \GuzzleHttp\Client();

// Define array of request body. 
$request_body = array();

try {
    $response = $client->request('POST','http://localhost/v1/wallet', array(
        'headers' => $headers,
        'json' => $request_body,
    )

    );
    print_r($response->getBody()->getContents());
}
catch (\GuzzleHttp\Exception\BadResponseException $e) {
    // handle exception or api errors.
    print_r($e->getMessage());
}
// ...
```

LANGUAGE: java
CODE:
```
URL obj = new URL("http://localhost/v1/wallet");
HttpURLConnection con = (HttpURLConnection) obj.openConnection();
con.setRequestMethod("POST");

int responseCode = con.getResponseCode();

BufferedReader in = new BufferedReader(
    new InputStreamReader(con.getInputStream()));
String inputLine;
StringBuffer response = new StringBuffer();

while ((inputLine = in.readLine()) != null) {
    response.append(inputLine);
}
in.close();

System.out.println(response.toString());
```

LANGUAGE: go
CODE:
```
package main

import (
    "bytes"
    "net/http"
)

func main() {
    headers := map[string][]string{
        "Content-Type": []string{"application/json"},
        "Accept": []string{"application/json"},
        "X-KMD-API-Token": []string{"API_KEY"},
    }

    data := bytes.NewBuffer([]byte{jsonReq})
    req, err := http.NewRequest("POST", "http://localhost/v1/wallet", data)
    req.Header = headers

    client := &http.Client{}
    resp, err := client.Do(req)
    // ...
}
```

--------------------------------

TITLE: nodekit bootstrap Command
DESCRIPTION: Initializes a fresh Algorand node by installing Algorand and starting the node with a Fast-Catchup. This command currently only supports the default data directory, /var/lib/algorand.

SOURCE: https://dev.algorand.co/nodes/nodekit-reference/commands

LANGUAGE: APIDOC
CODE:
```
nodekit bootstrap [flags]

Options:
  -h, --help   help for bootstrap
```

--------------------------------

TITLE: Fetch Applications (Go)
DESCRIPTION: Go example using the net/http package to make a GET request for Algorand applications.

SOURCE: https://dev.algorand.co/reference/rest-api/indexer

LANGUAGE: go
CODE:
```
package main

import (
"bytes"
"net/http"
)

func main() {
headers := map[string][]string{
"Accept": []string{"application/json"},
}
data := bytes.NewBuffer([]byte{jsonReq})
req, err := http.NewRequest("GET", "https://example.com/v2/applications", data)
req.Header = headers
client := &http.Client{}
resp, err := client.Do(req)
// ...
}
```

--------------------------------

TITLE: Bootstrap Algorand Node with NodeKit
DESCRIPTION: Initiates the Algorand node bootstrapping process using the NodeKit command-line tool. This command checks for existing installations and prompts the user for installation and fast-catchup preferences.

SOURCE: https://dev.algorand.co/nodes/nodekit-quick-start

LANGUAGE: bash
CODE:
```
./nodekit bootstrap
```

--------------------------------

TITLE: AlgorandClient Initialization Examples
DESCRIPTION: Demonstrates various static methods for initializing the AlgorandClient. These methods allow connection to different Algorand network configurations, such as default LocalNet, TestNet, MainNet, or custom setups using environment variables or pre-created client objects.

SOURCE: https://dev.algorand.co/algokit/utils/typescript/algorand-client

LANGUAGE: javascript
CODE:
```
const algorand = AlgorandClient.fromEnvironment();

const algorand = AlgorandClient.defaultLocalNet();

const algorand = AlgorandClient.testNet();

const algorand = AlgorandClient.mainNet();

const algorand = AlgorandClient.fromClients({ algod });

const algorand = AlgorandClient.fromClients({ algod, indexer, kmd });

const algorand = AlgorandClient.fromConfig({ algodConfig });

const algorand = AlgorandClient.fromConfig({ algodConfig, indexerConfig, kmdConfig });
```

--------------------------------

TITLE: Initialize AlgoKit Project
DESCRIPTION: Command to start the AlgoKit project initialization process. This launches an interactive menu to select project type, language, name, and template presets.

SOURCE: https://dev.algorand.co/getting-started/algokit-quick-start

LANGUAGE: bash
CODE:
```
algokit init
```

--------------------------------

TITLE: Create and Enter Installation Directory (macOS/Linux)
DESCRIPTION: Creates a directory named 'node' in the user's home directory and navigates into it. This is the first step for both macOS and Linux installations.

SOURCE: https://dev.algorand.co/nodes/installation/manual-installation

LANGUAGE: shell
CODE:
```
mkdir ~/node
cd ~/node
```

--------------------------------

TITLE: Get Asset By ID - Multi-language Examples
DESCRIPTION: Examples demonstrating how to retrieve asset information by its ID using the Algorand API. These snippets cover various programming languages and command-line tools, all targeting the same GET /v2/assets/{asset-id} endpoint with necessary authentication headers.

SOURCE: https://dev.algorand.co/reference/rest-api/algod

LANGUAGE: curl
CODE:
```
curl -X GET http://localhost/v2/assets/{asset-id} \
-H 'Accept: application/json' \
-H 'X-Algo-API-Token: API_KEY'
```

LANGUAGE: http
CODE:
```
GET http://localhost/v2/assets/{asset-id} HTTP/1.1
Host: localhost
Accept: application/json
```

LANGUAGE: javascript
CODE:
```
const headers = {
'Accept':'application/json',
'X-Algo-API-Token':'API_KEY'
};

fetch('http://localhost/v2/assets/{asset-id}',
{
method: 'GET',
headers: headers
})
.then(function(res) {
return res.json();
}).then(function(body) {
console.log(body);
});
```

LANGUAGE: ruby
CODE:
```
require 'rest-client'
require 'json'
headers = {
'Accept' => 'application/json',
'X-Algo-API-Token' => 'API_KEY'
}
result = RestClient.get 'http://localhost/v2/assets/{asset-id}',
params: {
},
headers: headers
p JSON.parse(result)
```

LANGUAGE: python
CODE:
```
import requests

headers = {
'Accept': 'application/json',
'X-Algo-API-Token': 'API_KEY'
}

r = requests.get('http://localhost/v2/assets/{asset-id}', headers = headers)
print(r.json())
```

LANGUAGE: php
CODE:
```
<?php

require 'vendor/autoload.php';

$headers = array(
'Accept' => 'application/json',
'X-Algo-API-Token' => 'API_KEY',
);

$client = new \GuzzleHttp\Client();

// Define array of request body.
$request_body = array();

try {
    $response = $client->request('GET','http://localhost/v2/assets/{asset-id}', array(
        'headers' => $headers,
        'json' => $request_body,
    )
    );
    print_r($response->getBody()->getContents());
}
catch (GuzzleHttp\Exception\BadResponseException $e) {
    // handle exception or api errors.
    print_r($e->getMessage());
}

// ...
?>
```

LANGUAGE: java
CODE:
```
URL obj = new URL("http://localhost/v2/assets/{asset-id}");
HttpURLConnection con = (HttpURLConnection) obj.openConnection();
con.setRequestMethod("GET");
int responseCode = con.getResponseCode();

BufferedReader in = new BufferedReader(
    new InputStreamReader(con.getInputStream()));
String inputLine;
StringBuffer response = new StringBuffer();

while ((inputLine = in.readLine()) != null) {
    response.append(inputLine);
}
in.close();

System.out.println(response.toString());
```

LANGUAGE: go
CODE:
```
package main

import (
    "bytes"
    "net/http"
)

func main() {
    headers := map[string][]string{
        "Accept": []string{"application/json"},
        "X-Algo-API-Token": []string{"API_KEY"},
    }

    data := bytes.NewBuffer([]byte{jsonReq})
    req, err := http.NewRequest("GET", "http://localhost/v2/assets/{asset-id}", data)
    req.Header = headers

    client := &http.Client{}
    resp, err := client.Do(req)
    // ...
}
```

--------------------------------

TITLE: Start NodeKit
DESCRIPTION: Initiates the NodeKit application. This is the primary command to run to begin managing your Algorand node and participation keys.

SOURCE: https://dev.algorand.co/nodes/nodekit-quick-start

LANGUAGE: shell
CODE:
```
./nodekit
```

--------------------------------

TITLE: Initialize AlgorandClient
DESCRIPTION: Demonstrates various static methods to initialize the `AlgorandClient` for connecting to different Algorand networks or custom configurations. These methods abstract away the complexities of client setup.

SOURCE: https://dev.algorand.co/algokit/utils/python/overview

LANGUAGE: python
CODE:
```
# Point to the network configured through environment variables or
# if no environment variables it will point to the default LocalNet configuration
algorand = AlgorandClient.from_environment()

# Point to default LocalNet configuration
algorand = AlgorandClient.default_localnet()

# Point to TestNet using AlgoNode free tier
algorand = AlgorandClient.testnet()

# Point to MainNet using AlgoNode free tier
algorand = AlgorandClient.mainnet()

# Point to a pre-created algod client
algorand = AlgorandClient.from_clients(algod=...)

# Point to a pre-created algod and indexer client
algorand = AlgorandClient.from_clients(algod=..., indexer=..., kmd=...)

# Point to custom configuration for algod
algod_config = AlgoClientNetworkConfig(server='...', token='...', port=...)
algorand = AlgorandClient.from_config(algod_config=algod_config)

# Point to custom configuration for algod and indexer and kmd
algod_config = AlgoClientNetworkConfig(server='...', token='...', port=...)
indexer_config = AlgoClientNetworkConfig(server='...', token='...', port=...)
kmd_config = AlgoClientNetworkConfig(server='...', token='...', port=...)
algorand = AlgorandClient.from_config(algod_config=algod_config, indexer_config=indexer_config, kmd_config=kmd_config)
```

--------------------------------

TITLE: GetSyncRound API Request Examples
DESCRIPTION: Code examples demonstrating how to call the GetSyncRound API endpoint using various programming languages and tools. These examples show how to make a GET request to http://localhost/v2/ledger/sync with the necessary headers.

SOURCE: https://dev.algorand.co/reference/rest-api/algod

LANGUAGE: curl
CODE:
```
curl -X GET http://localhost/v2/ledger/sync \
-H 'Accept: application/json' \
-H 'X-Algo-API-Token: API_KEY'
```

LANGUAGE: http
CODE:
```
GET http://localhost/v2/ledger/sync HTTP/1.1
Host: localhost
Accept: application/json
```

LANGUAGE: javascript
CODE:
```
const headers = {
'Accept':'application/json',
'X-Algo-API-Token':'API_KEY'
};

fetch('http://localhost/v2/ledger/sync', 
{
method: 'GET',
headers: headers
})
.then(function(res) {
return res.json();
}).then(function(body) {
console.log(body);
});
```

LANGUAGE: ruby
CODE:
```
require 'rest-client'
require 'json'

headers = {
'Accept' => 'application/json',
'X-Algo-API-Token' => 'API_KEY'
}

result = RestClient.get 'http://localhost/v2/ledger/sync', 
params: { 
}, headers: headers

p JSON.parse(result)
```

LANGUAGE: python
CODE:
```
import requests

headers = {
'Accept': 'application/json',
'X-Algo-API-Token': 'API_KEY'
}

r = requests.get('http://localhost/v2/ledger/sync', headers = headers)

print(r.json())
```

LANGUAGE: php
CODE:
```
require 'vendor/autoload.php';

$headers = array(
'Accept' => 'application/json',
'X-Algo-API-Token' => 'API_KEY',
);

$client = new \GuzzleHttp\Client();

// Define array of request body.
$request_body = array();

try {
    $response = $client->request('GET','http://localhost/v2/ledger/sync', array(
        'headers' => $headers,
        'json' => $request_body,
    )
    );
    print_r($response->getBody()->getContents());
}
catch (\GuzzleHttp\Exception\BadResponseException $e) {
    // handle exception or api errors.
    print_r($e->getMessage());
}
// ...
```

LANGUAGE: java
CODE:
```
URL obj = new URL("http://localhost/v2/ledger/sync");
HttpURLConnection con = (HttpURLConnection) obj.openConnection();
con.setRequestMethod("GET");
int responseCode = con.getResponseCode();

BufferedReader in = new BufferedReader(
    new InputStreamReader(con.getInputStream()));
String inputLine;
StringBuffer response = new StringBuffer();

while ((inputLine = in.readLine()) != null) {
    response.append(inputLine);
}
in.close();

System.out.println(response.toString());
```

LANGUAGE: go
CODE:
```
package main

import (
    "bytes"
    "net/http"
)

func main() {
    headers := map[string][]string{
        "Accept": []string{"application/json"},
        "X-Algo-API-Token": []string{"API_KEY"},
    }

    data := bytes.NewBuffer([]byte{jsonReq})
    req, err := http.NewRequest("GET", "http://localhost/v2/ledger/sync", data)
    req.Header = headers
    client := &http.Client{}
    resp, err := client.Do(req)
    // ...
}
```

--------------------------------

TITLE: Lookup Account Created Applications (Java HttpURLConnection)
DESCRIPTION: Java example using HttpURLConnection to make the GET request. It reads the input stream to get the response and prints it.

SOURCE: https://dev.algorand.co/reference/rest-api/indexer

LANGUAGE: java
CODE:
```
URL obj = new URL("https://example.com/v2/accounts/{account-id}/created-applications");
HttpURLConnection con = (HttpURLConnection) obj.openConnection();
con.setRequestMethod("GET");
int responseCode = con.getResponseCode();
BufferedReader in = new BufferedReader(
new InputStreamReader(con.getInputStream()));
String inputLine;
StringBuffer response = new StringBuffer();
while ((inputLine = in.readLine()) != null) {
response.append(inputLine);
}
in.close();
System.out.println(response.toString());
```

--------------------------------

TITLE: Complete Typed Client Usage Example
DESCRIPTION: A comprehensive example demonstrating the full lifecycle of using a typed application client. It includes setting up the Algorand client, creating a typed factory, deploying the contract idempotently, and preparing for contract calls.

SOURCE: https://dev.algorand.co/algokit/utils/python/typed-app-clients

LANGUAGE: python
CODE:
```
# Typed: Complete example using a typed application client
import algokit_utils

from artifacts.hello_world.hello_world_client import (
HelloArgs,  # Generated args class
HelloWorldFactory,  # Generated factory class
)

# Get Algorand client from environment variables
algorand = algokit_utils.AlgorandClient.from_environment()
depoloyer = algorand.account.from_environment("DEPLOYER")

# Create the typed app factory
typed_factory = algorand.client.get_typed_app_factory(
HelloWorldFactory, default_sender=deployer.address
)

# Deploy idempotently - creates if it doesn't exist or updates if changed
typed_client, result = typed_factory.deploy(
on_update=algokit_utils.OnUpdate.AppendApp,
on_schema_break=algokit_utils.OnSchemaBreak.AppendApp,
)
```

--------------------------------

TITLE: Install NodeKit via Shell Script
DESCRIPTION: Installs NodeKit by downloading and executing an installation script. This can be done using either wget or curl. The script detects your operating system and downloads the appropriate NodeKit executable.

SOURCE: https://dev.algorand.co/nodes/nodekit-quick-start

LANGUAGE: bash
CODE:
```
wget -qO- https://nodekit.run/install.sh | bash
```

LANGUAGE: bash
CODE:
```
curl -fsSL https://nodekit.run/install.sh | bash
```

--------------------------------

TITLE: Get Account Asset Information (Go)
DESCRIPTION: Go language example for making an HTTP GET request to retrieve account asset information. It demonstrates setting headers, creating the request, and executing it with a client.

SOURCE: https://dev.algorand.co/reference/rest-api/algod

LANGUAGE: go
CODE:
```
package main

import (
    "bytes"
    "net/http"
)

func main() {
    headers := map[string][]string{
        "Accept": []string{"application/json"},
        "X-Algo-API-Token": []string{"API_KEY"},
    }

    // Assuming jsonReq is defined elsewhere, or data is empty for GET
    // data := bytes.NewBuffer([]byte{jsonReq})
    data := bytes.NewBuffer([]byte{})

    req, err := http.NewRequest("GET", "http://localhost/v2/accounts/{address}/assets/{asset-id}", data)
    if err != nil {
        // handle error
    }
    req.Header.Set("Accept", "application/json")
    req.Header.Set("X-Algo-API-Token", "API_KEY")

    client := &http.Client{}
    resp, err := client.Do(req)
    if err != nil {
        // handle error
    }
    defer resp.Body.Close()

    // Process response body...
    // ...
}
```

--------------------------------

TITLE: Setup Algopy Testing Context Manager
DESCRIPTION: Initializes the algopy testing context manager, which is essential for running tests and interacting with the Algorand Virtual Machine (AVM) environment. This setup allows for the execution of various opcode examples.

SOURCE: https://dev.algorand.co/algokit/unit-testing/python/opcodes

LANGUAGE: python
CODE:
```
import algopy

from algopy_testing import algopy_testing_context

# Create the context manager for snippets below

ctx_manager = algopy_testing_context()

# Enter the context

context = ctx_manager.__enter__()
```

--------------------------------

TITLE: Example: Deploy Contract and Call Method
DESCRIPTION: A comprehensive example showing the typical workflow: setting up an Algorand client, defining a deployer account, creating a typed app factory, deploying a smart contract, and then calling an ABI method ('hello') on the deployed contract client.

SOURCE: https://dev.algorand.co/algokit/utils/typescript/typed-app-clients

LANGUAGE: typescript
CODE:
```
// A similar working example can be seen in the AlgoKit init production smart contract templates, when using TypeScript deployment

// In this case the generated factory is called `HelloWorldAppFactory` and is in `./artifacts/HelloWorldApp/client.ts`

import { HelloWorldAppClient } from './artifacts/HelloWorldApp/client';

import { AlgorandClient } from '@algorandfoundation/algokit-utils';

// These require environment variables to be present, or it will retrieve from default LocalNet

const algorand = AlgorandClient.fromEnvironment();

const deployer = algorand.account.fromEnvironment('DEPLOYER', (1).algo());

// Create the typed app factory

const factory = algorand.client.getTypedAppFactory(HelloWorldAppFactory, {
  creatorAddress: deployer,
  defaultSender: deployer,
});

// Create the app and get a typed app client for the created app (note: this creates a new instance of the app every time,
//  you can use .deploy() to deploy idempotently if the app wasn't previously
//  deployed or needs to be updated if that's allowed)

const { appClient } = await factory.send.create();

// Make a call to an ABI method and print the result

const response = await appClient.hello({ name: 'world' });

console.log(response);
```

--------------------------------

TITLE: Install AlgoKit on Windows
DESCRIPTION: Installs AlgoKit on Windows, requiring prerequisites like Git and Docker. It uses winget for Python installation and pipx for AlgoKit, with multiple terminal restarts recommended to ensure PATH updates.

SOURCE: https://dev.algorand.co/getting-started/algokit-quick-start

LANGUAGE: powershell
CODE:
```
winget install python.python.3.12
```

LANGUAGE: powershell
CODE:
```
pip install --user pipx
python -m pipx ensurepath
```

LANGUAGE: powershell
CODE:
```
pipx install algokit
```

LANGUAGE: powershell
CODE:
```
pipx upgrade algokit
```

--------------------------------

TITLE: AlgorandSubscriber with External Persistence
DESCRIPTION: This example demonstrates initializing an AlgorandSubscriber with an external persistence mechanism for watermarking. It shows how to pass custom `get` and `set` functions to the `watermarkPersistence` object. This setup allows the subscriber to resume syncing from the last persisted watermark after an interruption.

SOURCE: https://dev.algorand.co/algokit/subscribers/typescript/overview

LANGUAGE: typescript
CODE:
```
const subscriber = new AlgorandSubscriber({
  watermarkPersistence: {
    get: getSavedWatermark,
    set: saveWatermark
  },
  // ... other configuration options
}, ...)

// Alternatively, directly using the functions:
const watermark = await getSavedWatermark()
const result = await getSubscribedTransactions({ watermark, ... }, ...)
await saveWatermark(result.newWatermark)
```

--------------------------------

TITLE: Python Demo Deployment Output
DESCRIPTION: Example output from running the AlgoKit deployment commands for a Python project, showing the smart contract deployment and method call on Algorand LocalNet.

SOURCE: https://dev.algorand.co/getting-started/algokit-quick-start

LANGUAGE: bash
CODE:
```
Deploying hello_world

Called hello on HelloWorld (2225) with name=world, received: Hello, world
```

--------------------------------

TITLE: Launch Algorand Service (macOS)
DESCRIPTION: Commands to bootstrap the Algorand service using launchctl, list running services to confirm, and bootout a service if modifications are needed.

SOURCE: https://dev.algorand.co/nodes/installation/manual-installation

LANGUAGE: shell
CODE:
```
sudo launchctl bootstrap system /Library/LaunchDaemons/com.algorand.plist
sudo launchctl list | grep algorand
sudo launchctl bootout system /Library/LaunchDaemons/com.algorand.plist
```

--------------------------------

TITLE: Get Algorand Account Example
DESCRIPTION: Example usage of the getAccount function to load a private key from environment variables into an account object. If targeting LocalNet, the account is automatically created and funded.

SOURCE: https://dev.algorand.co/reference/algokit-utils-ts/api-reference/functions/getaccount

LANGUAGE: javascript
CODE:
```
const account = await getAccount({config: getAccountConfigFromEnvironment('ACCOUNT')}, algod)
```

--------------------------------

TITLE: Get Pending Transactions (Java HttpURLConnection)
DESCRIPTION: Java example using HttpURLConnection to get pending transactions.

SOURCE: https://dev.algorand.co/reference/rest-api/algod

LANGUAGE: java
CODE:
```
URL obj = new URL("http://localhost/v2/transactions/pending");
HttpURLConnection con = (HttpURLConnection) obj.openConnection();
con.setRequestMethod("GET");

int responseCode = con.getResponseCode();

BufferedReader in = new BufferedReader(
    new InputStreamReader(con.getInputStream()));
String inputLine;
StringBuffer response = new StringBuffer();

while ((inputLine = in.readLine()) != null) {
    response.append(inputLine);
}
in.close();

System.out.println(response.toString());
```

--------------------------------

TITLE: Get Configuration using Ruby RestClient
DESCRIPTION: Provides a Ruby example using the RestClient gem to fetch configuration. It sets up the necessary headers and makes a GET request, then parses the JSON response.

SOURCE: https://dev.algorand.co/reference/rest-api/algod

LANGUAGE: ruby
CODE:
```
require 'rest-client'
require 'json'

headers = {
'Accept' => 'application/json',
'X-Algo-API-Token' => 'API_KEY'
}

result = RestClient.get 'http://localhost/debug/settings/config',
params: {
},
headers: headers

p JSON.parse(result)
```

--------------------------------

TITLE: Initialize AlgoKit Project with Prompts
DESCRIPTION: Demonstrates the interactive prompts for initializing a new AlgoKit project, guiding users through project type selection and naming. It shows the initial questions asked by the CLI.

SOURCE: https://dev.algorand.co/algokit/algokit-cli/init

LANGUAGE: shell
CODE:
```
$ ~ algokit init

? Which of these options best describes the project you want to start? `Smart Contract` | `Dapp Frontend` | `Smart Contract & Dapp Frontend` | `Custom`

? Name of project / directory to create the project in:  my-cool-app
```

--------------------------------

TITLE: Get Pending Transactions (Ruby RestClient)
DESCRIPTION: Ruby example using the RestClient gem to get pending transactions.

SOURCE: https://dev.algorand.co/reference/rest-api/algod

LANGUAGE: ruby
CODE:
```
require 'rest-client'
require 'json'

headers = {
'Accept' => 'application/json',
'X-Algo-API-Token' => 'API_KEY'
}

result = RestClient.get 'http://localhost/v2/transactions/pending',
params: {
}, headers: headers

p JSON.parse(result)
```

--------------------------------

TITLE: Search Accounts API Examples
DESCRIPTION: Code samples demonstrating how to call the Algorand API to search for accounts. These examples cover various popular programming languages and command-line tools.

SOURCE: https://dev.algorand.co/reference/rest-api/indexer

LANGUAGE: curl
CODE:
```
curl -X GET https://example.com/v2/accounts \
-H 'Accept: application/json'
```

LANGUAGE: http
CODE:
```
GET https://example.com/v2/accounts HTTP/1.1
Host: example.com
Accept: application/json
```

LANGUAGE: javascript
CODE:
```
const headers = {
'Accept':'application/json'
};
fetch('https://example.com/v2/accounts',
{
method: 'GET',
headers: headers
})
.then(function(res) {
return res.json();
}).then(function(body) {
console.log(body);
});
```

LANGUAGE: ruby
CODE:
```
require 'rest-client'
require 'json'
headers = {
'Accept' => 'application/json'
}
result = RestClient.get 'https://example.com/v2/accounts',
params: {
}, headers: headers
p JSON.parse(result)
```

LANGUAGE: python
CODE:
```
import requests
headers = {
'Accept': 'application/json'
}
r = requests.get('https://example.com/v2/accounts', headers = headers)
print(r.json())
```

LANGUAGE: php
CODE:
```
<?php

require 'vendor/autoload.php';

$headers = array(
'Accept' => 'application/json',
);

$client = new \GuzzleHttp\Client();

// Define array of request body.
$request_body = array();

try {
    $response = $client->request('GET','https://example.com/v2/accounts', array(
        'headers' => $headers,
        'json' => $request_body,
    )
    );
    print_r($response->getBody()->getContents());
}
catch (GuzzleHttp\Exception\BadResponseException $e) {
    // handle exception or api errors.
    print_r($e->getMessage());
}

// ...
?>
```

LANGUAGE: java
CODE:
```
URL obj = new URL("https://example.com/v2/accounts");
HttpURLConnection con = (HttpURLConnection) obj.openConnection();
con.setRequestMethod("GET");
int responseCode = con.getResponseCode();
BufferedReader in = new BufferedReader(
    new InputStreamReader(con.getInputStream()));
String inputLine;
StringBuffer response = new StringBuffer();
while ((inputLine = in.readLine()) != null) {
    response.append(inputLine);
}
in.close();
System.out.println(response.toString());
```

LANGUAGE: go
CODE:
```
package main

import (
    "bytes"
    "net/http"
)

func main() {
    headers := map[string][]string{
        "Accept": []string{"application/json"},
    }
    data := bytes.NewBuffer([]byte{jsonReq})
    req, err := http.NewRequest("GET", "https://example.com/v2/accounts", data)
    req.Header = headers
    client := &http.Client{}
    resp, err := client.Do(req)
    // ...
}
```

--------------------------------

TITLE: Create AlgorandClient Instances
DESCRIPTION: Demonstrates creating AlgorandClient instances using various connection methods. This includes connecting via environment variables, default local network configurations, public test/main networks, pre-created clients, or custom server configurations.

SOURCE: https://dev.algorand.co/algokit/utils/algokit-clients

LANGUAGE: typescript
CODE:
```
const client1 = AlgorandClient.fromEnvironment()
const client2 = AlgorandClient.defaultLocalNet()
const client3 = AlgorandClient.testNet()
const client4 = AlgorandClient.mainNet()
const client5 = AlgorandClient.fromClients({ algod })
const client6 = AlgorandClient.fromClients({ algod, indexer, kmd })
const client7 = AlgorandClient.fromConfig({
algodConfig: {
server: 'http://localhost',
port: '4001',
token: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
},
})
const client8 = AlgorandClient.fromConfig({
algodConfig: algodConfig,
indexerConfig: indexerConfig,
kmdConfig: kmdConfig,
})
```

LANGUAGE: python
CODE:
```
algorand_client = AlgorandClient.from_environment()
algorand_client = AlgorandClient.default_localnet()
algorand_client = AlgorandClient.testnet()
algorand_client = AlgorandClient.mainnet()
algorand_client = AlgorandClient.from_clients(algod)
algorand_client = AlgorandClient.from_clients(algod, indexer, kmd)
algorand_client = AlgorandClient.from_config(
AlgoClientNetworkConfig(
server="http://localhost",
token="4001",
)
)
```