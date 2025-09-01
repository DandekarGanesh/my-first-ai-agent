import { GoogleGenAI } from "@google/genai";
import readlineSync from 'readline-sync';

const ai = new GoogleGenAI({apiKey: "API_KEY"});
const history = [];

// Functions
function prime({n}) {
    
    console.log("prime called, n :",n);
    if(n <= 2) {
        return false;
    }

    for(let i=2; i<n; i++) {
        if(n%i == 0) return false;
    }

    return true;
}

function sum({a, b}) {
    return a + b;
}

async function get_weather({city}) {
    try {
        let response = await fetch(`https://wttr.in/${city}?format=%c+%t`);
        let res = await response.text();
        return res;

    } catch(err) {
        return err;
    }
   
}


// Function Declerations
let sumDeclearation = {
    name: 'sum', 
    description: "Get the sum of 2 Numbers",
    parameters: {
        type: 'OBJECT',
        properties: {
            num1: {
                type: 'NUMBER',
                description: 'it will be the first number for addition eg: 5'
            },
            num2: {
                type: 'NUMBER',
                description: 'it will be the second number for addition eg: 10'
            }
        },
        required: ['num1', 'num2']
    }
}

let primeDeclearation = {
    name: 'prime', 
    description: "to check a number is prime or not",
    parameters: {
        type: 'OBJECT',
        properties: {
            num: {
                type: 'NUMBER',
                description: 'the number which we want to check that it is prime or not eg: 13'
            },
        },
        required: ['num']
    }
}

let getWeatherDeclearation = {
    name: 'get_weather', 
    description: "to check the current weather of a city, eg: Aurangabad",
    parameters: {
        type: 'OBJECT',
        properties: {
            city: {
                type: 'String',
                description: 'Name of the city whose current temperature we want eg1: Mumbai, eg2: delhi, eg3: Nagpur'
            },
        },
        required: ['city']
    }
}


const availableTools = {
    sum: sum,
    prime: prime,
    get_weather: get_weather
}



async function runAgent(userQ) {

    history.push({
        role: 'user',
        parts: [{text: userQ}]
    });


    while(true) { 

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: history,
        config: {
            // systemInstruction: 'You are an Ai Agent, and u will give ans only regarding the 3 tools which your are provided, and you will not give other answers',
            tools: [{
                functionDeclarations: [sumDeclearation, getWeatherDeclearation, primeDeclearation]
            }]
        } 
    });


    if(response.functionCalls && response.functionCalls.length > 0) {
        const {name, args} = response.functionCalls[0];

        const funCall = availableTools[name];
        const result = await funCall(args);

        const functionResponsePart = {
            name: name,
            response: {
                result: result
            }
        }

        // pushing in histoy that to which function we are making a call
        history.push({
            role: 'model',
            parts: [
                {
                    functionCall: response.functionCalls[0],
                }
            ]
        });

        // push result of function into history
        history.push({
            role: 'user',
            parts: [
                {
                    functionResponse: functionResponsePart
                }
            ]
        });

    } else {

        history.push({
        role: 'model',
        parts: [{ text: response.text }]
        });

        console.log(response.text);
        break;
    }
  }
  
}



const main = async () => {
    const userQ = readlineSync.question("Ask me Something => ");
    await runAgent(userQ);
    main();
}


main();












