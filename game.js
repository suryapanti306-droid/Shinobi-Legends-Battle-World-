const config = {
    type: Phaser.WEBGL,
    width: 1280,
    height: 720,
    backgroundColor: '#0c0c1e',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 800 }, debug: false }
    },
    scene: {
        preload: preload,
        create: create
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

const game = new Phaser.Game(config);
let player;

function preload() {
    // Abhi ke liye ek dummy image use kar rahe hain
    // Baad mein isko 'assets/characters/sb1_idle.png' se badal denge
    this.load.image('sb1', 'https://labs.phaser.io/assets/sprites/phaser-dude.png');
}

function create() {
    // Game ka naam
    this.add.text(20, 20, 'Shinobi Legends: Battle World', { 
        fontSize: '28px', 
        fill: '#ffcc00',
        fontFamily: 'Arial Black'
    });

    // Player add karo
    player = this.physics.add.sprite(config.width / 2, 500, 'sb1');
    player.setCollideWorldBounds(true);
    player.setScale(2); // Dude ko bada karo
    
    // Important: 2D flat rahe, dabba na bane
    player.setPipeline('TextureTintPipeline');
    
    this.add.text(400, 680, 'Step 1 Complete: Character Loaded', { 
        fontSize: '20px', 
        fill: '#00ff00' 
    });
}
