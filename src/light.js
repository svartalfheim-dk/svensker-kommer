import * as T from 'three'

// The city changes only when the camera moves. Keep its shaded colour and
// depth so that the moving pieces can still pass behind the scenery.
const vertexShader='varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}'
export class Still {
  constructor(renderer){
    this.r=renderer
    // Some Android drivers resolve a multisampled colour + depth target to
    // all zeros, even with no WebGL error. Keep this pass single-sampled there.
    this.src=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:ANDROID_APP?0:4})
    this.src.texture.colorSpace=T.SRGBColorSpace
    this.dest=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
    this.cam=new T.Camera()
    const plane=new T.PlaneGeometry(2,2)
    const uniforms=this.uniforms={img:{value:this.src.texture},dep:{value:this.src.depthTexture},
      dims:{value:new T.Vector2()},size:{value:1},photo:{value:this.dest.texture}}
    this.filter=new T.Mesh(plane,new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,
      fragmentShader:`
      uniform sampler2D img,dep;
      uniform vec2 dims;
      uniform float size;
      varying vec2 v;
      float z(vec2 p){return texture2D(dep,p).x*169.9;}
      void main(){
        float d=z(v);
        vec2 du=1./dims;
        vec2 world=size*du;
        vec2 dir=vec2(0.,1.);
        float ao=0.;
        // Reconstruct a normal using the smaller of the slopes on either side of the pixel.
        vec2 a=vec2(z(v+vec2(du.x,0.)),z(v+vec2(0.,du.y)))-d;
        vec2 b=d-vec2(z(v-vec2(du.x,0.)),z(v-vec2(0.,du.y)));
        vec2 slope=mix(a,b,step(abs(b),abs(a)))*size;
        vec3 n=normalize(vec3(slope,1.));
        for(int i=0;i<32;i++){
          float q=(float(i)+1.)*.03125;
          dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
          vec2 off=(.052+q*q*1.35)*dir;
          vec2 stepv=floor(off*size+.5);
          vec3 rel=vec3(stepv/size,d-z(v+stepv*du));
          float len=length(rel)+.0001;
          ao+=max(dot(n,rel)/len-.056,0.)*(1.-smoothstep(.0,1.88,len));
        }
        // Tilt-shift near the edges. The palace and the whole route remain sharp.
        float blur=smoothstep(.33,.56,abs(v.y-.51))*.94+smoothstep(.38,.57,abs(v.x-.5))*.86;
        blur*=.12+.88*smoothstep(0.06,.28,abs(v.x-.5))+.58*step(v.y,.23);
        vec3 col=texture2D(img,v).rgb*2.;
        for(int i=0;i<10;i++){
          dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
          col+=texture2D(img,v+dir*du*blur*sqrt(float(i)+1.)).rgb;
        }
        col/=12.;
        float occlusion=clamp(ao/32.*1.85,0.,.61);
        col*=1.-occlusion*vec3(1.,1.03,1.);
        col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,1.11);
        col=pow(max(col,vec3(0.)),vec3(1.05)) * vec3(1.11,1.09,1.04)+vec3(.004,.006,.012);
        gl_FragColor=vec4(sRGBTransferOETF(vec4(col,1.)).rgb,1.);
      }`
    }))
    this.quad=new T.Mesh(plane,new T.ShaderMaterial({uniforms,vertexShader,depthFunc:T.AlwaysDepth,
      fragmentShader:`
      uniform sampler2D photo,dep; varying vec2 v;
      void main(){
        gl_FragColor=texture2D(photo,v);
        gl_FragDepth=texture2D(dep,v).x;
      }`
    }))
    this.filter.frustumCulled=this.quad.frustumCulled=false
  }
  bake(scene,cam){
    const r=this.r, wh=r.getDrawingBufferSize(this.uniforms.dims.value)
    this.src.setSize(wh.x,wh.y);this.dest.setSize(wh.x,wh.y)
    this.uniforms.size.value=wh.y/(cam.top-cam.bottom)
    r.autoClear=true
    r.setRenderTarget(this.src);r.render(scene,cam)
    r.setRenderTarget(this.dest);r.render(this.filter,this.cam)
    r.setRenderTarget(null)
  }
  show(){
    this.r.autoClear=true
    this.r.render(this.quad,this.cam)
    this.r.autoClear=false
  }
}
