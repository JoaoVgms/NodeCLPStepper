const ws = new WebSocket("ws://localhost:1880/ws");

ws.onopen = () =>
{
      

}

var dataOld; 
var turnOff;
var data;

ws.onmessage = (event) => { // A CADA MENSAGEM RECEBIDA PELO WEBSOCKET
    data = JSON.parse(event.data); // TRANSFORMAR INFORMAÇÕES EM JSON

    if (data["STATUS"] != dataOld)
    {
        console.log("update");
        let turnOffStatus = updateStatus(data);
        turnOff = (turnOffStatus == 2 || turnOffStatus == 3) ? true : false;
    
    }

    updateOutput(data, turnOff);
    updateAnalog(data, turnOff);
    updateInput(data, turnOff);

    dataOld = data["STATUS"];
};

ws.onerror = (err) => {
    console.error("Erro WebSocket:", err);
};

ws.onclose = () => {
    updateOutput(data, true);
    updateAnalog(data, true);
    updateInput(data, true);
    connectAnimation();
    showAlert("CONEXÃO PERDIDA.", false)
}

// FUNÇÕES DE ATUALIZAÇÃO



function pushbutton(index) // A CADA VEZ QUE O BOTÃO FOR PRESSIONADO
{
    const inputDisplay = document.querySelectorAll("#output"); // PROCURA POR TODOS OS ELEMENTOS DE INPUT
    let state = inputDisplay[index].className; 

    state = state == "on" ? "off" : "on"; // INVERTE O ESTADO

    const payload = { // MONTA O PAYLOAD
        index : index,
        state : state
    };

    ws.send(JSON.stringify(payload)); // MANDA O NOVO ESTADO PARA O NODE
}

function updateInput(data, off)
{
    const inputDisplay = document.querySelectorAll("#input"); // PROCURAR PELOS ELEMENTOS DE INPUT
    try {
        for (let i = 0; i < 14; i++) {
            inputDisplay[i].className = off == true ? "off" : data[`INPUT${i + 1}`]; // ATUALIZAR CLASSE CONFORME JSON
        }
    } catch(error) {
        console.error("ERRO AO ATUALIZAR ELEMENTOS DE ENTRADA."); 
    }
}

function updateOutput(data, off)
{
    const outputDisplay = document.querySelectorAll("#output"); // PROCURAR PELOS ELEMENTOS DE OUTPUT
    try {
        for (let i = 0; i < 10; i++) {
            outputDisplay[i].className = off == true ? "off" : data[`OUTPUT${i + 1}`]; // ATUALIZAR CLASSE CONFORME JSON
        }

    } catch(error) {
        console.error("ERRO AO ATUALIZAR ELEMENTOS DE SAÍDA."); 
    }

}

function updateAnalog(data, off)
{
    const analogDisplay = document.querySelector("#analog_signal");

    try {
        let analogValue = parseFloat(data["ANALOG"]);

        analogValue = analogValue > 1000 ? 1000 : analogValue;

        analogDisplay.textContent = (off == true ? 0 : analogValue.toFixed(1)) + " de 1000.";

    } catch(error) {
        console.error("ERRO AO ATUALIZAR SINAL ANALÓGICO."); 
    }

    const outerBar = document.getElementById("outer_bar");
    const innerBar = document.getElementById("inner_bar");
    
    try
    {
        let barMargin = parseInt(data["ANALOG"]);
        barMargin *= (320/1000);
        innerBar.style.marginLeft = (off == true ? "320px" : `${barMargin}px`);
        
        outerBar.className = (off == true ? "off" : "on");

    } catch(error) {
        console.error("ERRO AO ATUALIZAR BARRA DE EXIBIÇÃO DO SINAL ANALÓGICO."); 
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
        }, 3000);
    }
}

function goToMotor()
{
    window.location.assign("motor.html");
}