let numberInput = document.getElementById("number-input");
let pulseInput = document.getElementById("pulse-input");
let table = document.getElementById("table");
let graph = document.getElementById("graph");

let errorMessage = ""

let points = []

numberInput.addEventListener("input",updateTable);
pulseInput.addEventListener("input",updateTable);

document.addEventListener('input', (event) => {
  if (event.target.matches('.cell')) {
    let info = event.target.id.split("-")

    if(event.target.id == "0-0"){
        event.target.value = 0
    }else if(event.target.value.trim() === ""){
        points[info[0]][info[1]] = null
    }else{
        points[info[0]][info[1]]=Number(event.target.value)
    }

    checkErrors();
    updateGraph();
    updateCode();
  }
});




function updateTable(){

    pulseInput.value = Math.round(pulseInput.value);

    points.splice(numberInput.value-1,-1)

    tableCode = ""
    for(let i =0;i<numberInput.value;i++){
        if(i>=points.length && !points[i]){
            points.push([null,null]);
        }
        points[0]=[0,0];

        if(i == numberInput.value - 1){
            points[i][0] = pulseInput.value;
            points[i][1] = 0;
        }

        placeHolder = " "
        tableCode += `
                    <tr>
                        <td><input type="text" class="cell" id="${i}-0" placeholder="${points[i][0] == null ? placeHolder : points[i][0]}"></td>
                        <td><input type="text" class="cell" id="${i}-1" placeholder="${points[i][1] == null ? placeHolder : points[i][1]}"></td>
                    <tr>`;

    }

    table.innerHTML = "";
    table.innerHTML += `
    <table>
    <caption>Points</caption>
    <thead>
        <tr>
        <th>Time (ms)</th>
        <th> Voltage/V<sub>0</sub></th>
        </tr>
    
    </thead>
    <tbody>


    ${tableCode}


    </tbody>
    </table>`
    checkErrors();
    updateGraph();
    updateCode();

}


function maxXandY(){
    let init = [points[0][0],points[0][1]];

    for(let i =0 ; i<numberInput.value;i++){
        if(points[i][0]>init[0]){
            init[0] = points[i][0]
        }
        if(points[i][1]>init[1]){
            init[1] = points[i][1]
        }
    }
    return init;
}

function isFunction(){
    for(let i =0 ; i<numberInput.value-1 ; i++){
        
        if(points[i+1][0]<points[i][0]){
            return false;
        }
    }
    return true;
}

function invalidPoints(){
    invalid = []
    for(let i = 0; i<numberInput.value;i++){
        if(points[i][0]==null || points[i][1] == null){
            invalid.push(i)
        }
    }
    return invalid
}

function checkErrors(){
    errorMessage = "<p>"
    if(isFunction() == false){
        errorMessage += "Not A Function!<br>"
    }

    for(let i = 0; i<invalidPoints().length;i++){
        errorMessage += `(Point ${invalidPoints()[i]+1}) is invalid <br>`
    }

    if(maxXandY()[1]!=1){
        errorMessage += "Max voltage HAS to equal V<sub>0</sub><br>"
    }

    if(maxXandY()[0] != pulseInput.value){
        errorMessage += "Your graph domain HAS to end at t<sub>1</sub><br>"
    }

    errorMessage += "</p>"
    document.getElementById("error-message").innerHTML = errorMessage
}
function textWidth(text, ctx){
    return ctx.measureText(text).width
}
function textHeight(text,ctx){
    let metrics = ctx.measureText(text)
    return metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
}

function updateGraph(){
    var ctx = graph.getContext("2d");
    var ctx2 = graph2.getContext("2d");
    ctx.clearRect(0, 0, graph.width, graph.height);
    ctx2.clearRect(0, 0, graph.width, graph.height);

    bounds = maxXandY();

    let graph_ratio =.6

    bounds[0] = graph_ratio*graph.width/pulseInput.value
    bounds[1] = graph_ratio*graph.height

    offset_X = .5*(1-graph_ratio)*graph.width
    offset_Y = .5*(1-graph_ratio)*graph.height

    //draws grid lines
    for(let i =0; i<5; i++){
        ctx.beginPath();
        ctx.strokeStyle = "#" + "77"*3
        ctx.lineWidth=1
        ctx.moveTo(offset_X + i*graph_ratio*graph.width/5, offset_Y);
        ctx.lineTo(offset_X + i*graph_ratio*graph.width/5,graph.height - offset_Y);

        ctx.moveTo(offset_X,i*graph_ratio*graph.height/5 + offset_Y);
        ctx.lineTo(graph.width - offset_X,i*graph_ratio*graph.height/5 + offset_Y);
        ctx.stroke()

        ctx2.beginPath();
        ctx2.strokeStyle = "#" + "77"*3
        ctx2.lineWidth=1
        ctx2.moveTo(offset_X + i*graph_ratio*graph.width/5, offset_Y);
        ctx2.lineTo(offset_X + i*graph_ratio*graph.width/5,-offset_Y+graph.height);

        ctx2.moveTo(offset_X,i*graph_ratio*graph.height/5 + offset_Y);
        ctx2.lineTo(graph.width - offset_X,i*graph_ratio*graph.height/5 + offset_Y);
        ctx2.stroke()

    }


    //draws axis canvas 1
    ctx.beginPath()
    ctx.strokeStyle = "#000000"
    ctx.lineWidth = 2;    
    ctx.moveTo(offset_X, offset_Y);
    ctx.lineTo(offset_X,graph.height - offset_Y);

    ctx.moveTo(offset_X, - offset_Y + graph.height);
    ctx.lineTo(graph.width - offset_X,-offset_Y + graph.height);

    ctx.moveTo(offset_X, offset_Y);
    ctx.lineTo(graph.width - offset_X,offset_Y);

    ctx.moveTo(graph.width - offset_X, offset_Y);
    ctx.lineTo(graph.width - offset_X,graph.height - offset_Y);

    //draw text for canvas 1
    ctx.font = '15px Arial';
    ctx.fillText("time", .5*graph.width - textWidth("time", ctx)/2, graph.height - offset_Y/2 + textHeight("time",ctx)/2);
    ctx.fillText("V/ V\u2080", .5*offset_X - textWidth("V/ V\u2080", ctx)/2, .5*graph.height);


    ctx.font = '12px Arial';
    ctx.fillText("0", offset_X - 1.5*textWidth("0",ctx), graph.height - offset_Y + textHeight("0",ctx))
    ctx.fillText("1", offset_X - 1.5*textWidth("1",ctx), offset_Y + textHeight("1",ctx)/2)
    ctx.fillText("t\u2081", graph.width - offset_X - textWidth("t\u2081", ctx)/2, graph.height - offset_Y + 1.5*textHeight("t\u2081",ctx));
    ctx.stroke();

    //draw axis for canvas 2 
    ctx2.beginPath()
    ctx2.strokeStyle = "#000000"
    ctx2.lineWidth = 2;    
    ctx2.moveTo(offset_X, offset_Y);
    ctx2.lineTo(offset_X,graph.height - offset_Y);

    ctx2.moveTo(offset_X, - offset_Y + graph.height);
    ctx2.lineTo(graph.width - offset_X,-offset_Y + graph.height);

    ctx2.moveTo(offset_X, offset_Y);
    ctx2.lineTo(graph.width - offset_X,offset_Y);

    ctx2.moveTo(graph.width - offset_X, offset_Y);
    ctx2.lineTo(graph.width - offset_X,graph.height - offset_Y);

    // draws text for canvas 2
    ctx2.font = '15px Arial';
    ctx2.fillText("time", .5*graph.width - textWidth("time", ctx)/2, graph.height - offset_Y/2 + textHeight("time",ctx)/2);
    ctx2.fillText("V/ V\u2080", .5*offset_X - textWidth("V/ V\u2080", ctx)/2, .5*graph.height);

    ctx2.font = '12px Arial';
    ctx2.fillText("0", offset_X - 1.5*textWidth("0",ctx), graph.height - offset_Y + textHeight("0",ctx))
    ctx2.fillText("1", offset_X - 1.5*textWidth("1",ctx), offset_Y + textHeight("1",ctx)/2)
    ctx2.fillText("t\u2081", graph.width - offset_X - textWidth("t\u2081", ctx)/2, graph.height - offset_Y + 1.5*textHeight("t\u2081",ctx));
    ctx2.stroke();

    //draw ideal wave
    for(let i=0;i<numberInput.value-1;i++){
        if(points[i][0]!=null && points[i][1]!=null&& points[i+1][0]!=null && points[i+1][1] !=null){
            ctx.beginPath()
            ctx.strokeStyle = "#0000ff"
            ctx.lineWidth = 5;    
            ctx.moveTo(points[i][0] * bounds[0] + offset_X, graph.height - offset_Y -points[i][1] * bounds[1]);
            ctx.lineTo(points[i+1][0] * bounds[0] + offset_X,graph.height - offset_Y -points[i+1][1] * bounds[1]);
            ctx.stroke();
        }
    }
    //draw actual wave
    let yVal2
    for(let i=0;i<numberInput.value-1;i++){
        for(let j = points[i][0]; j< points [i+1][0]; j++){
            let yVal = (points[i+1][1]-points[i][1])/(points[i+1][0]-points[i][0])*(j - points[i][0])+points[i][1];

            if(i<numberInput.value -2){
                yVal2 = yVal2
            }


            ctx2.beginPath()
            ctx2.strokeStyle = "#0000ff"
            ctx2.lineWidth = 5;    
            ctx2.moveTo(graph_ratio*graph.width*j/pulseInput.value + offset_X, (1-yVal)*graph_ratio*graph.height + offset_Y);
            ctx2.lineTo(graph_ratio*graph.width*(j+1)/pulseInput.value + offset_X, (1-yVal)*graph_ratio*graph.height + offset_Y);


            if(j>0){
                
                ctx2.moveTo(graph_ratio*graph.width*(j)/pulseInput.value + offset_X, (1-yVal)*graph_ratio*graph.height + offset_Y);
                ctx2.lineTo(graph_ratio*graph.width*(j)/pulseInput.value + offset_X, (1-yVal2)*graph_ratio*graph.height + offset_Y);
            }
            ctx2.stroke();
            yVal2 = yVal

        }
    }
    ctx2.beginPath()
    ctx2.strokeStyle = "#0000ff"
    ctx2.lineWidth = 5; 
    ctx2.moveTo(graph.width-offset_X, (1-yVal2)*graph_ratio*graph.height + offset_Y);
    ctx2.lineTo(graph.width-offset_X, (1)*graph_ratio*graph.height + offset_Y);
    ctx2.stroke()


}

function updateCode(){
    if(errorMessage == "<p></p>"){
        document.getElementById("output-code").innerText = createCode();
    }else{
        document.getElementById("output-code").innerText = "";
    }
}

function createCode(){
code = ""

let whileLoops = ""

for(let i =1 ; i<numberInput.value ; i++){
if(points[i] [0]-points[i-1][0] > 0){
whileLoops += `
    while(millis() - initTime < ${points[i][0]}){
        dacWrite(25, volts*(${(points[i][1]-points[i-1][1])/(points[i][0]-points[i-1][0])}*((millis() - initTime) - ${points[i-1][0]})+${points[i-1][1]}));
    };
`

}
whileLoops +=`
dacWrite(25,0);
while(millis() - initTime < 1000/hZ){};
`
}
code += `
/*
#define OLED_MOSI   23
#define OLED_CLK    18
#define OLED_DC     2
#define OLED_CS     5
#define OLED_RESET  4
*/
// Initialize Display
#include <Arduino.h>
#include <U8g2lib.h>
#include <SPI.h>

// Constructor for Hardware SPI: U8G2_DRIVER_NAME_F_4W_HW_SPI(rotation, cs, dc, reset)
// Adjust the driver (SSD1306) and resolution (128X64) for your specific display [3, 11].
U8G2_SSD1306_128X64_NONAME_F_4W_HW_SPI u8g2(U8G2_R0, /* cs=*/ 5, /* dc=*/ 2, /* reset=*/ 4);

//
int pulseWidth=${pulseInput.value};

void setup() {
  //u8g2 is the name of the screen
  u8g2.begin();
  Serial.begin(9600);

  //these are the pins attached to the button, keep this in mind while attached your buttons:
  //14:increases voltage
  //33: decreases voltage
  //26:increases frequency
  //12:decreases frequency
  //if you attach the wrong button to the wrong pin it is okay! you can change what each pin does further down into the loop() function
  //initializes all the pins to take in input as well as having a pull up resistor
  //keep in mind that the default value of a push to close button with a pull up resistor is 1, and 0 when pushed
  pinMode(12,INPUT_PULLUP);
  pinMode(14,INPUT_PULLUP);
  pinMode(26,INPUT_PULLUP);
  pinMode(33,INPUT_PULLUP);

  //this is the pin that outputs the voltage onto the frog
  pinMode(25, OUTPUT);

}
int hZ=1000/(2*pulseWidth);
//voltage is adjustable on a scale from 0-255, 255 is 3.3V, 0 is 0V, 127 is 1.65V
int volts=127;
//for the screen, it is wise to not update it too often as it is a demanding task and can cause issues
int lastTimeRendered=0;
void loop() {
  int initTime=millis();
  //updates the screen, the number in the if statement is how often it renders, it's also how often it reads user input
  if(millis()-lastTimeRendered>100){

    //the inverse logic of the buttons means that all the buttons will return a value of 1 when not pressed on, image two forces from opposite acting on an object, if you want the object to move up the downwards force would have to weaken, which is why a minus sign is being used increase a value
    //if a button is doing the wrong action, you put its attached pin into your desired action statement, (your pins of choice is 14,33,26, and 12)
    //the if statements prefixing the operations are limiters that don't let you go out of range

    //increases the voltage
    if(volts>0){volts-=digitalRead(14);};
    //decreases the voltage
    if(volts<255){volts+=digitalRead(33);};
    //increases the frequency
    if(hZ > 0){hZ-=digitalRead(26);};
    //decreases the frequency
    if(hZ < 1000/pulseWidth){hZ+=digitalRead(12);};




    //built in screen functions that draw the text
    u8g2.clearBuffer();					// Clear internal memory
    u8g2.setFont(u8g2_font_tiny5_tf );	// Choose a font
    u8g2.drawStr(10,10,"volts: ");	// Write something to the buffer
    u8g2.drawStr(10,25,"hZ: ");
    u8g2.drawStr(10,40,"pulseWidth: ");
    u8g2.drawStr(10,55,"dutyCycle: ");
    u8g2.setCursor(50,10);
    u8g2.print(3.3*(double)volts/255);

    u8g2.setCursor(50,25);
    u8g2.print(hZ);

    u8g2.setCursor(60,40);
    u8g2.print(pulseWidth);

    double dutyCycle=(double)100*pulseWidth*hZ/1000;
    u8g2.setCursor(60,55);
    u8g2.print(dutyCycle);

    u8g2.drawStr(70,10,"avgVolts");
    u8g2.setCursor(100,10);
    double avgVolt=(double)(3.3/255)*volts*(double)dutyCycle/100;
    u8g2.print(avgVolt);

    u8g2.sendBuffer();	// Transfer buffer to display
    lastTimeRendered=millis();				
  }

${whileLoops}
}


`
return code


}
