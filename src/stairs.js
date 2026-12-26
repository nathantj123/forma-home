// A quarter-turn stair has a straight flight, a level landing and a short
// return. Render and walk the same runs, measured in feet from the plan.
export function stairHeight(stair,rise,x,z){
 const {x:left,z:top,width,run,turn,end,steps,lastSteps}=stair
 const landing=left+run, bottom=top+width
 if(x<left||x>end||z<top||z>bottom+turn)return null
 const step=rise/(steps+lastSteps)
 if(z<=bottom)return Math.min(1,(x-left)/run)*steps*step
 if(x>=(stair.returnX??landing))return (steps+(z-bottom)/turn*lastSteps)*step
 return null
}

// The same horizontal coordinates can be a room beneath a high landing.
export function walkingHeight(shape,rise,x,z,feet){
 const y=stairHeight(shape,rise,x,z)
 return y!==null&&feet<.5&&y>=6.5?null:y
}
