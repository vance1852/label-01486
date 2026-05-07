varying vec2 vUv;
varying float vElevation;
varying float vErosion;
varying float vCrack;
varying vec3 vPos;
uniform float uProgress;
void main(){
  vec3 cBase=vec3(0.65,0.55,0.4);
  vec3 cSed=vec3(0.55,0.45,0.35);
  vec3 cClay=vec3(0.75,0.55,0.35);
  vec3 cCrack=vec3(0.3,0.22,0.15);
  vec3 cEro=vec3(0.35,0.25,0.18);
  vec3 cRidge=vec3(0.82,0.72,0.52);
  
  vec3 col=cBase;
  float d=distance(vUv,vec2(0.5));
  float basin=smoothstep(0.55,0.2,d);
  
  col=mix(col,cSed,basin*smoothstep(0.25,0.45,uProgress));
  float dryProg=smoothstep(0.45,0.6,uProgress);
  col=mix(col,cClay,dryProg*basin*0.7);
  col=mix(col,cCrack,vCrack*0.8);
  
  float eroProg=smoothstep(0.6,1.0,uProgress);
  if(vErosion>0.05){
    col=mix(col,cEro,min(vErosion*1.5,1.0));
  }else if(eroProg>0.0&&basin>0.3&&vErosion<0.02){
    col=mix(col,cRidge,eroProg*0.6);
  }
  
  vec3 dx=dFdx(vPos),dy=dFdy(vPos);
  vec3 n=normalize(cross(dx,dy));
  float diff=max(dot(n,normalize(vec3(-1,2,1))),0.0);
  col*=(0.5+0.6*diff);
  
  gl_FragColor=vec4(col,1.0);
}
