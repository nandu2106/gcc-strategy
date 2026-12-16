// Compact software rasterizer for browsers that do not expose a WebGL 2 context.
// All render paths use the scene's world matrices and indexed geometry.
typedef unsigned int u32;
typedef unsigned char u8;
typedef struct {float x,y,z,w,u,v,r,g,b;} Pt;
static Pt pts[200000];
static u32 *out;
static float *depth;
static int W,H,tw,th,blend,side,writeZ,opacity;
static u32 *tex;
static float alphaCut;
static float min(float a,float b){return a<b?a:b;}
static float max(float a,float b){return a>b?a:b;}
static int sat(float a){return (int)min(max(a,0),255);}
static int frac(int x,int maxV){return x<0?0:(x>=maxV?maxV-1:x);}
static int R(u32 a){return a&255;}
static int G(u32 a){return a>>8&255;}
static int B(u32 a){return a>>16&255;}
static u32 rgb(int r,int g,int b){return 0xff000000u | (b<<16) | (g<<8) | r;}
void begin(u32* pix,float* d,int w,int h){
 out=pix; depth=d; W=w;H=h;
 for(int i=0;i<w*h;i++){pix[i]=0xff18100a;d[i]=0;}
}
static Pt lerp(Pt a,Pt b,float t){
 return (Pt){a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,0,a.w+(b.w-a.w)*t,a.u+(b.u-a.u)*t,a.v+(b.v-a.v)*t,
 a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t};
}
static void triangle(Pt a,Pt b,Pt c){
 float za=1/a.w,zb=1/b.w,zc=1/c.w;
 float ax=(1+a.x*za)*W*.5f,ay=(1-a.y*za)*H*.5f;
 float bx=(1+b.x*zb)*W*.5f,by=(1-b.y*zb)*H*.5f;
 float cx=(1+c.x*zc)*W*.5f,cy=(1-c.y*zc)*H*.5f;
 float area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
 if((side==0&&area>=0)||(side==1&&area<=0)||__builtin_fabsf(area)<.00002f)return;
 int left=(int)max(0,min(ax,min(bx,cx))+.5f),right=(int)min(W,max(ax,max(bx,cx))+.5f);
 int top=(int)max(0,min(ay,min(by,cy))+.5f),bottom=(int)min(H,max(ay,max(by,cy))+.5f);
 if(left>=right||top>=bottom)return;
 float inv=1/area,x1=(by-cy)*inv,y1=(cx-bx)*inv,x2=(cy-ay)*inv,y2=(ax-cx)*inv;
 int w=tw,h=th;u32 *map=tex;
 if(map){
   float dx1=b.u-a.u,dx2=c.u-a.u,dy1=b.v-a.v,dy2=c.v-a.v;
   float k=__builtin_fabsf((dx1*dy2-dx2*dy1)*inv*w*h);
   if(w>0 && h>0)while(k>3.2f && w>4 && h>4){map+=w*h;w>>=1;h>>=1;k*=.25f;}
 }
 float au=a.u*w,bu=b.u*w,cu=c.u*w,av=a.v*h,bv=b.v*h,cv=c.v*h;
 for(int y=top;y<bottom;y++){
  float p=((left+.5f-cx)*x1+(y+.5f-cy)*y1),q=((left+.5f-cx)*x2+(y+.5f-cy)*y2);
  int i=y*W+left;
  for(int x=left;x<right;x++,i++,p+=x1,q+=x2){
   float k=1-p-q;
   if(p<-.000013f||q<-.000013f||k<-.000013f)continue;
   float fa=za*p,fb=zb*q,fc=zc*k,iz=fa+fb+fc;
   if(iz<depth[i])continue;
   float s=1/iz;fa*=s;fb*=s;fc*=s;
   int al=opacity;u32 t=0xffffffff;
   if(map){
    int u=frac((int)(au*fa+bu*fb+cu*fc),w),v=frac((int)(av*fa+bv*fb+cv*fc),h);
    t=map[u+w*v];al=al*(t>>24)/255;
    if(al<alphaCut||al<2)continue;
   }
   int r=sat(R(t)*(a.r*fa+b.r*fb+c.r*fc)),g=sat(G(t)*(a.g*fa+b.g*fb+c.g*fc)),bl=sat(B(t)*(a.b*fa+b.b*fb+c.b*fc));
   if(blend||al<255){
    u32 old=out[i];int d=blend?255:255-al;
    r=min(255,(r*al+R(old)*d)/255);g=min(255,(g*al+G(old)*d)/255);bl=min(255,(bl*al+B(old)*d)/255);
   }
   out[i]=rgb(r,g,bl);if(writeZ)depth[i]=iz;
  }
 }
}
static void clip(Pt a,Pt b,Pt c){
 float near=.027f;
 if(a.w<near&&b.w<near&&c.w<near)return;
 if(a.w>=near&&b.w>=near&&c.w>=near){triangle(a,b,c);return;}
 Pt list[4],p[3]={a,b,c};int n=0;
 for(int k=0;k<3;k++){
  Pt u=p[k],v=p[(k+1)%3];
  if(u.w>=near)list[n++]=u;
  if((u.w<near)!=(v.w<near))list[n++]=lerp(u,v,(near-u.w)/(v.w-u.w));
 }
 triangle(list[0],list[1],list[2]);if(n==4)triangle(list[0],list[2],list[3]);
}
void mesh(float* m,float* pos,float* norm,float* uv,u32* idx,int vertices,int count,u32 *texture,int width,int height,int flags){
 if(vertices>200000)return;
 tex=texture;tw=width;th=height;side=flags&3;blend=flags&4;writeZ=flags&8;opacity=(int)(m[29]*255);alphaCut=m[30]*255;
 float *n=m+16;
 for(int i=0;i<vertices;i++){
  float x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];
  Pt *p=pts+i;
  p->x=x*m[0]+y*m[4]+z*m[8]+m[12];p->y=x*m[1]+y*m[5]+z*m[9]+m[13];
  p->w=x*m[3]+y*m[7]+z*m[11]+m[15];
  p->u=uv?uv[i*2]:0;p->v=uv?(flags&16?1-uv[i*2+1]:uv[i*2+1]):0;
  float r=m[25],g=m[26],b=m[27];
  if(norm&&!(flags&32)){
   float i1=norm[i*3],i2=norm[i*3+1],i3=norm[i*3+2];
   float dx=i1*n[0]+i2*n[3]+i3*n[6],dy=i1*n[1]+i2*n[4]+i3*n[7],dz=i1*n[2]+i2*n[5]+i3*n[8];
   float mag=1/__builtin_sqrtf(dx*dx+dy*dy+dz*dz+.0000001f);dx*=mag;dy*=mag;dz*=mag;
   float light=max(0,-.41f*dx+.76f*dy+.50f*dz),rim=max(0,.83f*dx+.40f*dy-.38f*dz);
   float shine=max(0,-.23f*dx+.45f*dy+.862f*dz);shine*=shine;shine*=shine;shine*=shine;shine*=shine;
   float spec=m[28]*(shine*shine*.76f+.23f*rim*rim);
   float fill=max(0,.4f*dy+.90f*-dz);
   r=r*(.59f+.68f*light+.23f*rim+.25f*fill)+spec;
   g=g*(.68f+.62f*light+.33f*rim+.37f*fill)+spec;
   b=b*(.79f+.57f*light+.40f*rim+.55f*fill)+spec;
  }
  p->r=r;p->g=g;p->b=b;
 }
 for(int k=0;k<count;k+=3){
  Pt a=pts[idx?idx[k]:k],b=pts[idx?idx[k+1]:k+1],c=pts[idx?idx[k+2]:k+2];
  if((a.x< -a.w&&b.x< -b.w&&c.x< -c.w)||(a.x>a.w&&b.x>b.w&&c.x>c.w)||(a.y< -a.w&&b.y< -b.w&&c.y< -c.w)||(a.y>a.w&&b.y>b.w&&c.y>c.w))continue;
  clip(a,b,c);
 }
}
void mips(u32 *a,int w,int h){
 while(w>4&&h>4){
  u32 *dst=a+w*h;
  for(int j=0;j<h/2;j++)for(int i=0;i<w/2;i++){
   u32 *p=a+2*(j*w+i),s=p[0],t=p[1],u=p[w],v=p[w+1];
   dst[j*(w/2)+i]=((s>>2)&0x3f3f3f3fu)+((t>>2)&0x3f3f3f3fu)+((u>>2)&0x3f3f3f3fu)+((v>>2)&0x3f3f3f3fu)+0x03030303u;
  }
  a=dst;w>>=1;h>>=1;
 }
}

void skin(float *dst,float *normals,float *p,float *n,float *weights,float *joints,float *mat,int count){
 for(int i=0;i<count;i++){
  float x=p[0],y=p[1],z=p[2],a=n[0],b=n[1],c=n[2];
  float u=0,v=0,w=0,r=0,s=0,t=0;
  for(int j=0;j<4;j++){
   float f=weights[j];if(f<.000001f)continue;
   float *m=mat+16*(int)joints[j];
   u+=f*(x*m[0]+y*m[4]+z*m[8]+m[12]);v+=f*(x*m[1]+y*m[5]+z*m[9]+m[13]);w+=f*(x*m[2]+y*m[6]+z*m[10]+m[14]);
   r+=f*(a*m[0]+b*m[4]+c*m[8]);s+=f*(a*m[1]+b*m[5]+c*m[9]);t+=f*(a*m[2]+b*m[6]+c*m[10]);
  }
  dst[0]=u;dst[1]=v;dst[2]=w;normals[0]=r;normals[1]=s;normals[2]=t;
  dst+=3;normals+=3;p+=3;n+=3;weights+=4;joints+=4;
 }
}
