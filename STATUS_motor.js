
const stepperStatus = new WebSocket("ws://localhost:1880/status");


stepperStatus.onopen = () =>
{
    

}

stepperStatus.onmessage = (event) => { // A CADA MENSAGEM RECEBIDA PELO WEBSOCKET
    statusData = JSON.parse(event.data);
    updateStepperStatus(statusData);
};

stepperStatus.onerror = (err) => {
    console.error("Erro WebSocket:", err);
};

stepperStatus.onclose = () => {

}

function updateStepperStatus(statusData)
{
    const statusBoxes = document.querySelectorAll("#status_info_square");

    for (let i = 0; i < 9; i++)
    {
        if(statusData[campos[i]] == 1)
        {
            statusBoxes[i].className = "on";
        }
        else
        {
            statusBoxes[i].className = "off";
        }

    }
}

const campos = [
    "ACTIVATED", "ENABLED", "ERROR",
    "STANDSTILL ", "CONSTANTVELOCITY", "ACCELERATING",
    "DECELERATING", "DRIVEREADY", "RESTARTREQUIRED"
];

const ul = document.querySelector(".status_info_list");
const template = document.getElementById("status_template");
const statusSquares = {};

campos.forEach(nomeCampo => {
    const clone = template.content.cloneNode(true);

    const square = clone.querySelector(".status_info_square");
    const text = clone.querySelector(".status_info_text");

    text.textContent = nomeCampo;

    statusSquares[nomeCampo] = square;

    ul.appendChild(clone);
});



