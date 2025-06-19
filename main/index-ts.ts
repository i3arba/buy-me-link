// Imports in TypeScript happens differently. They are imported through the `node_modules` folder.
    // So, it's necessary to install the dependency
import {
    createWalletClient, 
    custom,
    createPublicClient,
    defineChain,
    parseEther,
    formatEther,
    //these are the types to define the variables
    WalletClient,
    PublicClient,
    Chain,
    Address
} from "viem";

// To access Ethereum functionalities, it's necessary to import this new module.
    // This one doesn't have a specific thing to import. You just need to import it.
import "viem/window";

import {
    contractAddress,
    abi as buyMeAlinkABI
} from "../constants/constants-ts.ts";

// Variables that represents HTML elements, must be marked as HTMLElement. In this case, they are buttons and a input field.
const connectButton = document.getElementById("connectButton") as HTMLButtonElement ;
const donateButton = document.getElementById("donateButton") as HTMLButtonElement;
const ethAmountInput = document.getElementById("ethAmountInput") as HTMLInputElement;
const balanceButton = document.getElementById("balanceButton") as HTMLButtonElement;
const withdrawButton = document.getElementById("withdraw") as HTMLButtonElement;
const donatedAmount = document.getElementById("amountDonated") as HTMLButtonElement;

// Wallet's address are interpreted as strings by TypeScript
let walletClient : WalletClient;
let publicClient : PublicClient;

async function connect(): Promise<void> {
    if( typeof window.ethereum !== "undefined"){
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });
        await walletClient.requestAddresses();
        connectButton.innerHTML = "Connected";
    } else {
        connectButton.innerHTML = "Please, install MetaMask!";
    }
}

async function donate(): Promise<void> {
    const ethAmount = ethAmountInput.value;
    if( typeof window.ethereum !== "undefined"){
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });
        const [connectedAccount] = await walletClient.requestAddresses();
        const currentChain = await getCurrentChain(walletClient);
        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });
        const {
            request
        } = await publicClient.simulateContract({
            address: contractAddress,
            abi: buyMeAlinkABI,
            functionName: "fund",
            account: connectedAccount,
            chain: currentChain,
            value: parseEther(ethAmount)
        });

        const hash = await walletClient.writeContract(request);
        console.log(hash);
    } else {
        connectButton.innerHTML = "Please, install MetaMask!";
    }

}

async function getBalance(): Promise<void> {
    if( typeof window.ethereum !== "undefined"){
        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });
        const balance = await publicClient.getBalance({
            address: contractAddress
        })
        console.log(formatEther(balance));
    } else {
        connectButton.innerHTML = "Please, install MetaMask!";
    }
}

async function withdraw(): Promise<void> {
    if( typeof window.ethereum !== "undefined"){
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });
        const [connectedAccount] = await walletClient.requestAddresses();

        const currentChain = await getCurrentChain(walletClient);

        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });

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
        connectButton.innerHTML = "Please, install MetaMask!";
    }
}

async function getDonation(): Promise<void> {
    if( typeof window.ethereum !== "undefined"){

        // Create wallet client for getting addresses
        const walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });

        // Get connected account and current chain
        const [connectedAccount] = await walletClient.requestAddresses();
        const currentChain = await getCurrentChain(walletClient);

        // Create public client for reading data
        publicClient = createPublicClient({
            transport: custom(window.ethereum),
            chain: currentChain
        });

        try{
            const donationAmount = await publicClient.readContract({
                address: contractAddress,
                abi: buyMeAlinkABI,
                functionName: "getAddressToAmountFunded",
                args: [connectedAccount]
            }) as bigint;
            
            console.log('Formatted donation amount:', formatEther(donationAmount));

        } catch (error) {
            console.error('Error reading donation amount:', error);
            throw error;
        }
    } else {
        connectButton.innerHTML = "Please, install MetaMask!";
    }
}

/*
        Helper Function
*/
// This one, in particular, returns the Chain to the function that call it.
async function getCurrentChain(walletClient: WalletClient): Promise<Chain> {
    const currentChain = defineChain({
        id: 31337,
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

connectButton.onclick = connect
donateButton.onclick = donate
balanceButton.onclick = getBalance
withdrawButton.onclick = withdraw
donatedAmount.onclick = getDonation