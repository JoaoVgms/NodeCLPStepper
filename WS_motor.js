const ws = new WebSocket("ws://localhost:1880/ws");

ws.onopen = () =>
{
      

}

function updateVelocity(data)
{
    const velocityDisplay = document.querySelector("#speed_value");
    velocityDisplay.textContent = data["CURRENT_VELOCITY"];
}
function updatePosition(data)
{
    const velocityDisplay = document.querySelector("#position_value");
    velocityDisplay.textContent = data["CURRENT_POSITION"];
}

var dataOld; 
var turnOff;
var data;

ws.onmessage = (event) => { // A CADA MENSAGEM RECEBIDA PELO WEBSOCKET
    data = JSON.parse(event.data); // TRANSFORMAR INFORMAÇÕES EM JSON


    if (data["STATUS"] != dataOld)
    {
        let turnOffStatus = updateStatus(data);
        turnOff = (turnOffStatus == 2 || turnOffStatus == 3) ? true : false;
    }

    updateInput(data, turnOff);
    

    dataOld = data["STATUS"];
};

ws.onerror = (err) => {
    console.error("Erro WebSocket:", err);
};

ws.onclose = () => {
    updateInput(data, true);
    connectAnimation();
    showAlert("CONEXÃO PERDIDA.", false)
}

// FUNÇÕES DE ATUALIZAÇÃO


function updateInput(data, off)
{
    const inputDisplay = document.querySelectorAll("#input"); // PROCURAR PELOS ELEMENTOS DE INPUT
    try {
        for (let i = 0; i < 8; i++) {
            inputDisplay[i].className = off == true ? "off" : data[`INPUT${i + 1}`]; // ATUALIZAR CLASSE CONFORME JSON
        }
    } catch(error) {
        console.error("ERRO AO ATUALIZAR ELEMENTOS DE ENTRADA."); 
    }
}




function updateStatus(data)
{
    let statusValue = parseInt(data["STATUS"]);

    try {
    
        switch (statusValue)
        {
            case 0: // UNDEFINED
                console.log("undefined");
                break;
            case 1: // ONLINE
                stopConnectAnimation();
                updateDisplayStatus("on", "off", "off");
                showAlert("Conectado.", true);
                break;
            case 2: // OFFLINE
                stopConnectAnimation();
                updateDisplayStatus("off", "off", "off");
                showAlert("Conexão Perdida.", true);
                break;
            case 3: // CONNECTING
                showAlert("Conectando...", true);
                connectAnimation();
                break;
            case 4: // ERRO DE MENSAGEM
                updateDisplayStatus("red", "red", "red");
                break;
            default: // ERRO DE CASE
                updateDisplayStatus("red", "red", "red");
                break;
        }
    
    } catch(error) {
        console.error("ERRO AO ATUALIZAR STATUS."); 
    }
    
    return statusValue;
}

function updateDisplayStatus(firstLED, secondLED, thirdLED)
{
    const statusDisplay = document.querySelectorAll("#status");
    statusDisplay[0].className = firstLED;
    statusDisplay[1].className = secondLED;
    statusDisplay[2].className = thirdLED;
}


let animationRunning = false;

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function connectAnimation() {
    if (animationRunning) return;
    animationRunning = true;

    while (animationRunning) {
        updateDisplayStatus("on", "red", "yellow");
        await sleep(250);

        if (!animationRunning) break;

        updateDisplayStatus("off", "off", "off");
        await sleep(250);
    }
}

function stopConnectAnimation() {
    animationRunning = false;
    updateDisplayStatus("off", "off", "off");
}

function showAlert(message, close)
{
    const alert = document.querySelector("#alert");
    const alertMessage = document.querySelector("#alert_message");
    
    alertMessage.textContent = message;
    alert.className = "show";

    if (close)
    {
        setTimeout(() => {
            alert.classList.remove("show");
        }, 1000);
    }
}


