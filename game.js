
const W = 1280, H = 720;
const FILES = ["SB2.png","SB3.png","SB4.png","SB5.png","SB6.png","SB7.png","SB8.png","SB09.png","SB10.png"];
const NAMES = ["EMBER WARDEN","STORM WEAVER","VEIL STALKER","STONE COLOSSUS","FROST MARA","JADE SENTINEL","IRON TUSK","TIDE SAGE","ABYSS EMPEROR"];
const THEMES = ["SHINOBI TEMPLE","BAMBOO FOREST","MOUNTAIN DOJO","FIRE ARENA","ICE PALACE","JADE GARDEN","IRON FORTRESS","WATER SHRINE","DARK EMPIRE","FINAL SANCTUM"];
const SAVE_KEY = "shinobi_legends_save_v1";

const DEFAULT_SAVE = { level:1, coins:0, unlocked:[0], selected:0 };

class ShinobiGame extends Phaser.Scene {
    constructor(){ super("Shinobi"); }

    preload(){
        this.load.image("opening","assets/characters/lobby/opening%20-%20background.png");
        this.load.image("arena","assets/characters/lobby/Lobby%20%E2%80%93%20background.png");
        FILES.forEach((f,i)=>this.load.image("hero"+i,"assets/characters/"+f));
    }

    create(){
        this.save = this.loadSave();
        this.mode = "menu";
        this.busy = false;
        this.guarding = false;
        this.root = this.add.container(0,0);

        this.input.keyboard.on("keydown",e=>{
            if(this.mode!=="fight") return;
            const k=e.key.toLowerCase();
            if(k==="j") this.attack("SHAOLIN TIGER PALM",10);
            if(k==="k") this.attack("MUAY THAI KNEE",15);
            if(k==="l") this.attack("KALARIPAYATTU SWEEP",20);
            if(k===" ") this.dodge();
            if(k==="shift") this.special();
            if(k==="g") this.guard();
        });

        this.showMenu();
    }

    loadSave(){
        try {
            const old=JSON.parse(localStorage.getItem(SAVE_KEY));
            if(old && Array.isArray(old.unlocked)) return {...DEFAULT_SAVE,...old};
        } catch(e){}
        return {...DEFAULT_SAVE};
    }

    saveGame(){
        try { localStorage.setItem(SAVE_KEY,JSON.stringify(this.save)); } catch(e){}
    }

    clear(){
        if(this.enemyTimer){ this.enemyTimer.remove(); this.enemyTimer=null; }
        this.tweens.killAll();
        this.root.removeAll(true);
        this.busy=false;
        this.guarding=false;
    }

    addText(x,y,text,size=26,color="#ffffff",origin=0.5){
        const t=this.add.text(x,y,text,{
            fontFamily:"Arial",
            fontSize:size+"px",
            color,
            fontStyle:"bold",
            stroke:"#10091b",
            strokeThickness:4,
            align:"center"
        }).setOrigin(origin);
        this.root.add(t);
        return t;
    }

    button(x,y,label,callback,width=190){
        const bg=this.add.rectangle(x,y,width,54,0x702b18,0.96)
            .setStrokeStyle(2,0xffcf70);
        const txt=this.add.text(x,y,label,{
            fontSize:"21px",fontStyle:"bold",color:"#ffffff"
        }).setOrigin(0.5);
        this.root.add([bg,txt]);
        bg.setInteractive({useHandCursor:true});
        txt.setInteractive({useHandCursor:true});
        bg.on("pointerdown",callback);
        txt.on("pointerdown",callback);
        bg.on("pointerover",()=>bg.setFillStyle(0xb45a21));
        bg.on("pointerout",()=>bg.setFillStyle(0x702b18));
    }

    addBackground(key="opening"){
        if(this.textures.exists(key)){
            const bg=this.add.image(W/2,H/2,key);
            bg.setDisplaySize(W,H);
            bg.setDepth(-5);
            this.root.add(bg);
        } else {
            const bg=this.add.rectangle(W/2,H/2,W,H,0x101426);
            this.root.add(bg);
        }
        const shade=this.add.rectangle(W/2,H/2,W,H,0x050713,0.48);
        this.root.add(shade);
    }

    heroImage(index,x,y,maxHeight=430){
        const key="hero"+index;
        if(!this.textures.exists(key)){
            const fallback=this.add.rectangle(x,y,170,300,0x8b3542);
            this.root.add(fallback);
            return fallback;
        }
        const img=this.add.image(x,y,key);
        img.setScale(Math.min(390/img.width,maxHeight/img.height));
        this.root.add(img);
        return img;
    }

    showMenu(){
        this.clear();
        this.mode="menu";
        this.addBackground("opening");

        this.addText(640,105,"SHINOBI LEGENDS",60,"#ffcc55");
        this.addText(640,165,"ULTIMATE BATTLE WORLD",29);
        this.addText(640,235,"30 LEVELS  •  MARTIAL ARTS  •  BOSS BATTLES",21,"#ffe1a0");

        this.heroImage(this.save.selected,640,430,350);

        this.addText(640,625,"COINS: "+this.save.coins+"     LEVEL: "+this.save.level,23,"#ffdf8a");

        this.button(640,680,"START CAMPAIGN",()=>this.startFight(),280);
        this.button(250,680,"CHARACTERS",()=>this.showRoster(),200);
    }

    showRoster(){
        this.clear();
        this.mode="roster";
        this.addBackground("opening");

        this.addText(640,65,"WARRIOR SELECT",42,"#ffcc55");
        const i=this.save.selected;
        this.heroImage(i,640,365,420);
        this.addText(640,590,NAMES[i],30,"#ffe1a0");

        const unlocked=this.save.unlocked.includes(i);
        this.addText(640,630,unlocked?"UNLOCKED":"LOCK COST: 100 COINS",19);

        this.button(250,365,"◀",()=>{
            this.save.selected=(i+FILES.length-1)%FILES.length;
            this.showRoster();
        },100);

        this.button(1030,365,"▶",()=>{
            this.save.selected=(i+1)%FILES.length;
            this.showRoster();
        },100);

        if(unlocked){
            this.button(640,685,"SELECT WARRIOR",()=>{
                this.saveGame();
                this.showMenu();
            },230);
        } else {
            this.button(640,685,"UNLOCK WARRIOR",()=>{
                if(this.save.coins>=100){
                    this.save.coins-=100;
                    this.save.unlocked.push(i);
                    this.saveGame();
                    this.showRoster();
                } else {
                    this.addText(640,550,"NOT ENOUGH COINS",22,"#ff7777");
                }
            },230);
        }
        this.button(1100,65,"BACK",()=>this.showMenu(),130);
    }

    startFight(){
        this.clear();
        this.mode="fight";
        this.playerHealth=100;
        this.enemyHealth=100;
        this.busy=false;
        this.guarding=false;

        this.level=this.save.level;
        this.isBoss=this.level%3===0;
        this.theme=THEMES[(Math.floor((this.level-1)/3))%THEMES.length];

        this.addBackground("arena");

        this.addText(640,35,"LEVEL "+this.level+"  •  "+this.theme,27,"#ffdc80");
        this.addText(640,76,this.isBoss?"BOSS BATTLE":"SHINOBI TRIAL",23,"#ff7777");

        this.player=this.heroImage(this.save.selected,340,420,465);
        const rival=(this.save.selected+1)%FILES.length;
        this.enemy=this.heroImage(rival,940,420,this.isBoss?490:430);
        this.enemy.setFlipX(true);

        this.addText(170,105,NAMES[this.save.selected],21);
        this.addText(1080,105,this.isBoss?"BOSS": "RIVAL",21,"#ffaaaa");

        this.playerBar=this.add.graphics();
        this.enemyBar=this.add.graphics();
        this.root.add([this.playerBar,this.enemyBar]);
        this.updateBars();

        this.message=this.addText(640,540,"FIGHT!",30,"#ffdf8a");

        this.button(120,650,"SHAOLIN",()=>this.attack("TIGER PALM",10),150);
        this.button(315,650,"MUAY THAI",()=>this.attack("ELBOW / KNEE",15),170);
        this.button(520,650,"KALARIPAYATTU",()=>this.attack("KALARIPAYATTU",20),205);
        this.button(730,650,"DODGE",()=>this.dodge(),130);
        this.button(900,650,"GUARD",()=>this.guard(),130);
        this.button(1100,650,"SPECIAL",()=>this.special(),150);

        this.enemyTimer=this.time.addEvent({
            delay:this.isBoss?1600:2200,
            loop:true,
            callback:()=>this.enemyAttack()
        });
    }

    updateBars(){
        this.playerBar.clear();
        this.enemyBar.clear();

        this.playerBar.fillStyle(0x292929);
        this.playerBar.fillRect(65,125,400,25);
        this.playerBar.fillStyle(0x20d878);
        this.playerBar.fillRect(65,125,400*this.playerHealth/100,25);

        this.enemyBar.fillStyle(0x292929);
        this.enemyBar.fillRect(815,125,400,25);
        this.enemyBar.fillStyle(0xe63e4d);
        this.enemyBar.fillRect(815,125,400*this.enemyHealth/100,25);
    }

    attack(name,damage){
        if(this.mode!=="fight"||this.busy||this.enemyHealth<=0)return;
        this.busy=true;
        this.message.setText(name);

        this.tweens.add({
            targets:this.player,
            x:650,
            angle:-8,
            duration:220,
            yoyo:true,
            onComplete:()=>{
                this.enemyHealth=Math.max(0,this.enemyHealth-damage);
                this.hitEffect(this.enemy);
                this.updateBars();
                this.busy=false;
                this.checkWinner();
            }
        });
    }

    dodge(){
        if(this.mode!=="fight"||this.busy)return;
        this.busy=true;
        this.message.setText("NINJUTSU • SHADOW DODGE");
        this.player.setAlpha(0.45);

        this.tweens.add({
            targets:this.player,
            x:170,
            angle:-20,
            duration:250,
            yoyo:true,
            onComplete:()=>{
                this.player.setPosition(340,420);
                this.player.setAngle(0);
                this.player.setAlpha(1);
                this.busy=false;
            }
        });
    }

    guard(){
        if(this.mode!=="fight")return;
        this.guarding=true;
        this.message.setText("DEFENSIVE STANCE • GUARD");
        this.time.delayedCall(1300,()=>this.guarding=false);
    }

    special(){
        if(this.mode!=="fight"||this.busy||this.enemyHealth<=0)return;
        this.busy=true;
        this.message.setText("SHINOBI ART • SECRET TECHNIQUE");
        this.cameras.main.shake(250,0.012);

        this.tweens.add({
            targets:this.player,
            x:680,
            angle:18,
            duration:320,
            yoyo:true,
            onComplete:()=>{
                this.enemyHealth=Math.max(0,this.enemyHealth-30);
                this.hitEffect(this.enemy);
                this.updateBars();
                this.player.setPosition(340,420);
                this.player.setAngle(0);
                this.busy=false;
                this.checkWinner();
            }
        });
    }

    enemyAttack(){
        if(this.mode!=="fight"||this.busy||this.enemyHealth<=0||this.playerHealth<=0)return;

        if(this.guarding){
            this.message.setText("ATTACK BLOCKED!");
            return;
        }

        this.message.setText("RIVAL COUNTER ATTACK");
        this.cameras.main.shake(100,0.004);

        this.tweens.add({
            targets:this.enemy,
            x:600,
            duration:180,
            yoyo:true,
            onComplete:()=>{
                this.playerHealth=Math.max(0,this.playerHealth-(this.isBoss?14:8));
                this.hitEffect(this.player);
                this.updateBars();
                this.checkWinner();
            }
        });
    }

    hitEffect(target){
        this.cameras.main.shake(110,0.006);
        const flash=this.add.circle(target.x,target.y-100,45,0xffd45c,0.9);
        this.root.add(flash);
        this.tweens.add({
            targets:flash,
            scale:2.2,
            alpha:0,
            duration:300,
            onComplete:()=>flash.destroy()
        });
    }

    checkWinner(){
        if(this.enemyHealth<=0){
            if(this.enemyTimer)this.enemyTimer.remove();
            const reward=this.isBoss?60:20;
            this.save.coins+=reward;
            if(this.level<30)this.save.level=this.level+1;
            else this.save.level=30;
            this.saveGame();
            this.message.setText("VICTORY!  +"+reward+" COINS");
            this.time.delayedCall(1800,()=>this.showMenu());
        } else if(this.playerHealth<=0){
            if(this.enemyTimer)this.enemyTimer.remove();
            this.message.setText("DEFEAT • TRY AGAIN");
            this.time.delayedCall(1800,()=>this.startFight());
        }
    }
}

const config={
    type:Phaser.AUTO,
    width:W,
    height:H,
    backgroundColor:"#080914",
    scale:{
        mode:Phaser.Scale.FIT,
        autoCenter:Phaser.Scale.CENTER_BOTH
    },
    scene:[ShinobiGame]
};

new Phaser.Game(config);
