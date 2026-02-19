const stepper = new WebSocket("ws://localhost:1880/stepper");

stepper.onopen = () =>
{
    
}

stepper.onmessage = (event) => { // A CADA MENSAGEM RECEBIDA PELO WEBSOCKET
    stepperData = JSON.parse(event.data);

    updateVelocity(stepperData);
    updatePosition(stepperData);
    updateAnalog(stepperData, false);
    updateEnabledText(stepperData.ENABLE);
};

stepper.onerror = (err) => {
    console.error("Erro WebSocket:", err);
};

stepper.onclose = () => {

}

addEventListener("mouseup", () => JogControl(0));

var form = document.getElementById("ParameterForm");
form.addEventListener('submit', handleForm);

function JogControl(method)
{
    let payload;

    switch (method)
    {
        case 0:
            payload = { // MONTA O PAYLOAD
                JOG_FORWARD: 0,
                JOG_BACKWARD: 0,
            };
            break;
        case 1:
            payload = { // MONTA O PAYLOAD
                JOG_FORWARD: 0,
                JOG_BACKWARD: 1
            };
            break;
        case 2:
            payload = { // MONTA O PAYLOAD
                JOG_FORWARD: 1,
                JOG_BACKWARD: 0
            };
            break;
        default:
            payload = { // MONTA O PAYLOAD
                JOG_FORWARD: 0,
                JOG_BACKWARD: 0
            };
            break;
    }
    stepper.send(JSON.stringify(payload)); // MANDA O NOVO ESTADO PARA O NODE
}

function updateEnabledText(status) //MELHORAR FUNÇÃO PARA ACEITAR TEXTOS DIFERENTES.
{
    const EnabledText = document.querySelector("#enabled_text");
    const enableDisplay = document.querySelector("#enable");

    switch (status)
    {
        case 0:
            EnabledText.textContent = "Current Status: Disabled";
            enableDisplay.className = "red";
            break;
        case 1:
            EnabledText.textContent = "Current Status: Enabled";
            enableDisplay.className = "on";
            break;
        case "STOP":
            EnabledText.textContent = "Current Status: DISCONNECTED";
            enableDisplay.className = "null";
            break;
    }

}

function updateAnalog(data, off)
{

    const outerBar = document.querySelector("#outer_bar");
    const innerBar = document.querySelector("#inner_bar");
    
    try
    {
        let barMargin = parseInt(data["CURRENT_VELOCITY"]);
        let total = parseInt(data["TARGET_VELOCITY"]);
        barMargin *= (420/total);
        innerBar.style.marginLeft = (off == true ? "420px" : `${barMargin}px`);
        
        outerBar.className = (off == true ? "off" : "on");

    } catch(error) {
        console.error("ERRO AO ATUALIZAR BARRA DE EXIBIÇÃO DO SINAL ANALÓGICO."); 
    }
}

function changeEnable(state)
{
    let enable;
    switch (state)
    {
        case 0:
            enable = { // MONTA O PAYLOAD
                ENABLE: 0
            };
            break;
        case 1:
            enable = { // MONTA O PAYLOAD
                ENABLE: 1
            };
            break;
        default:
            enable = { // MONTA O PAYLOAD
                ENABLE: 0
            };
            break;

    }
    stepper.send(JSON.stringify(enable)); // MANDA O NOVO ESTADO PARA O NODE
}

function handleForm(event) {
    event.preventDefault();
    // Your form processing logic goes here (e.g., sending data with Fetch API or AJAX)
    const formData = new FormData(form);

    let parameters;
    let index = 0;


    for (var pair of formData.entries()) {

        if(pair[1] != "")
        {
            switch (pair[0])
            {
                case "targetVelocity":
                    parameters =
                    {
                        TARGET_VELOCITY : pair[1]
                    }
                    stepper.send(JSON.stringify(parameters));
                    break;
                case "rampUpTime":
                    parameters =
                    {
                        RAMP_UP_TIME : pair[1]
                    }
                    stepper.send(JSON.stringify(parameters));
                    break;
                case "rampDownTime":
                    parameters =
                    {
                        RAMP_DOWN_TIME : pair[1]
                    }
                    stepper.send(JSON.stringify(parameters));
                    break;
            }

        }
        
    }
}

