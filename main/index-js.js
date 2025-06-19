//  5. Step
import { 
    createWalletClient, 
    custom,
    // 16. Step
    // To interact with a blockchain, we need the PublicClient. As the WalletClient only give was wallet powers.
    createPublicClient,
    // 29. Step
    // Import `defineChain` tool from viem's toolbox
    defineChain,
    // 30. Step
    // We need a function to standardize the ETH amount sent to the contract through the UI
    // To do so, we need to always work with base e18
    // So, we need to import another viem tool
    parseEther,
    formatEther
} from "https://esm.sh/viem";
// 20. Step
// Import smart contract address and ABI to interact with it.
import {
    contractAddress,
    abi as buyMeAlinkABI
} from "../constants/constants-js.js";

// 1. Step
// First of all, we create a constant variable to store the button created on the HTML side
// To get the right button, we use the id added to it through the `getElementById` JS method.
// This method is the extension of the document object. The document is the index.html we created before
// Now, this JS variable represents the connect button on our website.
const connectButton = document.getElementById("connectButton");
// 10. Step
// Instantiate the button as a JS element to receive functionalities
const donateButton = document.getElementById("donateButton");
// 13. Step
// Create a JS variable to retrieve the amount to be deposited from the input field
// This variable will always contain the user's input amount
const ethAmountInput = document.getElementById("ethAmountInput");
// 35. Step
// Instantiate a JS variable to represent the balanceButton
const balanceButton = document.getElementById("balanceButton");
// 38. Step -> Starting the challenge without PC
// Let's instantiate a JS variable to represent the withdraw button
const withdrawButton = document.getElementById("withdraw");
// 7. Step
// We need to make the wallet accessible across the whole script. So, we need a variable.
// This variable will store the wallet info got from the Viem's `createWalletClient object.
let walletClient;
// 17. Step
// Create a JS variable to store Viem's `createWalletClient` object
    // This could be inside of the function. But, many of our's functions will use it, it's better to create here.
let publicClient;

//  2. Step
// Now, we can add some functionalities to this button, like:
// we can create a function to execute something to the console when the button is clicked.
// First of all, we need to create the function:
async function connect() {
    // 4. Step
    // Then, we need to check if the user has the metamask installed
        // So, we check if the window.ethereum object exists, which means the wallet is installed
    if( typeof window.ethereum !== "undefined"){
        //  6. Step
        // Now we will use the createWalletClient from viem to access the Viem's wallet client
        walletClient = createWalletClient({
            // this allow us to get a custom Ethereum wallet from the user browser.
            transport: custom(window.ethereum)
            // NOTE: This same structure allow us to connect to different type of accounts, not only MetaMask.
        });
        // 8. Step
        // Now, we can get the needed info from the wallet object.
            // However, the `requestAddresses` return a promise.
            // So, we need to make `connect` function async and use the `await` keyword.
        await walletClient.requestAddresses();
        // 9. Step
        // Let's update the message for users to fully understand that their are connected as expected.
        connectButton.innerHTML = "Connected";
    } else {
        // If not, we ask the user to install it by changing the button name to the instruction bellow.
        connectButton.innerHTML = "Please, install MetaMask!";
    }
}

// 12. Step
// Create the function to handle donations
async function donate() {
    // 14. Step
    // Retrieve the ethAmount from the input field and make available as a local JS variable
    const ethAmount = ethAmountInput.value;
    // 15. Step
    // Now, we can interact with the smart contract. So, we will use almost the same structure as before
        // However, we will check if the user is logged and if he is, we will allow him to deposit.
    if( typeof window.ethereum !== "undefined"){
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });
        // 24. Step
        // retrieve the callee address that will be executing the donation
            // We need to use the brackets because this call returns a list.
            // So, this is shorthand way to say that the first item of the
            // list will be called `connectedAccount` for us to use.
        const [connectedAccount] = await walletClient.requestAddresses();
        // 29. Step
        // Instantiate a variable to store the chain's info
        const currentChain = await getCurrentChain(walletClient);

        // 18. Step
        // Then, we initiate the public's client instance
        // Through it, we can interact with the contract
        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });
        // 32. Step
        // The simulation returns an object. This object is the simulation's data
            // We can use it to execute the function later on.
            // So, if the simulation passes, we know that our tx will passes.
        const {
            request 
            // 19. Step
            // First, we will simulate a transaction on the contract. It allow us to, without spend any tokens
            // verify if it will go through or not, and only then we really execute it on-chain
                // It will take multiple params that can be imported from other files or manually added to this particular one.
        } = await publicClient.simulateContract({
            // 21. Step
            // Set the imported address as param for the function
            address: contractAddress,
            // 22. Step
            // Set the imported abi as param for the function
            abi: buyMeAlinkABI,
            // 23. Step
            // Set the smart contract's function to be called
            functionName: "fund",
            // 25. Step
            // Set the caller's address. This is be dynamic and depends on who is connected.
            // That's why we need the walletClient to provide us the data
            account: connectedAccount,
            // 26. Step
            // Set the chain that is being used. This is a bit complicate when using custom chains with viem
                // So, we need a helper function to identify this data
            chain: currentChain,
            // 31. Step
            // Set the value that is being donated wrapping it as an ETHER value, which means, base e18.
            value: parseEther(ethAmount)
        });

        // 33. Step
        // Now we have all we need to execute this transaction. so, let's do it
        // The real call will returns a hash. So we capture it to monitor it
        // and return it to the user
        const hash = await walletClient.writeContract(request);
        console.log(hash);
    } else {
        connectButton.innerHTML = "Please, install MetaMask!";
    }

}

// 34. Step
// Now, we already have operations connect and Buy $LINK buttons
// It's time to check the contract balance
async function getBalance() {
    if( typeof window.ethereum !== "undefined"){
        // 35. Step
        // We don't need a wallet in here. All we need is the PublicClient tools
        // The initialization is the same.
        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });
        // 36. Step
        // Then, we can use the `getBalance` method from the particular address.
            // In this case, the address is the contract.
        const balance = await publicClient.getBalance({
            address: contractAddress
        })
        // 37. Step
        // To better visualize it, we can use the formatEther method.
        // NOTE: Need to import it from Viem.
        console.log(formatEther(balance));
    } else {
        // If not, we ask the user to install it by changing the button name to the instruction bellow.
        connectButton.innerHTML = "Please, install MetaMask!";
    }
}

// 39. Step
// Withdraw function manually implemented. It's working!
async function withdraw() {
    // Checks if the user is connected
    if( typeof window.ethereum !== "undefined"){
        // Initiate wallet
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });
        // gets users data using the walletClient instance
        const [connectedAccount] = await walletClient.requestAddresses();
        // gets the chain data
        const currentChain = await getCurrentChain(walletClient);
        // initiate the public client to enable on-chain interaction
        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });
        // Simulate the transaction to ensure it correct before the real call
        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: buyMeAlinkABI,
            functionName: "withdraw",
            account: connectedAccount,
            chain: currentChain
        });

        const hash = await walletClient.writeContract(request);
        console.log(hash);
    } else {
        // If not, we ask the user to install it by changing the button name to the instruction bellow.
        connectButton.innerHTML = "Please, install MetaMask!";
    }
}

/*
        Helper Function
*/

// 27. Step
// This function will build the payload to be used by viem's client
async function getCurrentChain(client) {
    // We get the chainId of the connected chain
    const chainId = await client.getChainId()
    // 28. Step
    // We define the chain according to custom infos
    // To do so, we need `defineChain` tool from viem.
    const currentChain = defineChain({
        id: chainId,
        name: "Barba's Chain", //It can be completely custom
        nativeCurrency: {
        name: "Beard Threads", //It can be completely custom
        symbol: "BTH", //It can be completely custom
        decimals: 18,
        },
        rpcUrls: {
        default: {
            http: ["http://localhost:8545"],
        },
        },
    })
    return currentChain
}

/*
            Triggers
*/

// 3. Step
// Now, we need to execute the function.
    // In this case, we need this function to be executed only when the `Connect` button is clicked.
connectButton.onclick = connect
// 11. Step
// Enable button functionalities through JS function
donateButton.onclick = donate

// 36. Step
// Trigger the balance function
balanceButton.onclick = getBalance

// 39. Step
// Trigger the withdraw function
withdrawButton.onclick = withdraw