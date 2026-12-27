
const FILES = [
  "SB2.png", "SB3.png", "SB4.png",
  "SB5.png", "SB6.png", "SB7.png",
  "SB8.png", "SB09.png", "SB10.png"
];

const NAMES = [
  "EMBER WARDEN", "STORM WEAVER", "VEIL STALKER",
  "STONE COLOSSUS", "FROST MARA", "JADE SENTINEL",
  "IRON TUSK", "TIDE SAGE", "ABYSS EMPEROR"
];

const SAVE_KEY = "shinobi_legends_save_v1";

class ShinobiGame extends Phaser.Scene {
  constructor() {
    super("Shinobi");
  }

  preload() {
    this.load.image("opening",
      "assets/characters/lobby/opening%20-%20background.png");

    this.load.image("lobby",
      "assets/characters/lobby/Lobby%20%E2%80%93%20background.png");

    FILES.forEach((file, i) => {
      this.load.image("hero" + i, "assets/characters/" + file);
    });
  }

  create() {
    this.save = this.loadSave();
    this.root = this.add.container(0, 0);
    this.mode = "intro";
    this.currentTimer = null;
    this.fullscreenAsked = false;

    this.input.on("pointerdown", () => this.enterFullscreen());

    this.scale.on("resize", () => {
      if (this.mode === "intro") this.showIntro(false);
      else if (this.mode === "menu") this.showMenu();
      else if (this.mode === "characters") this.showCharacters();
      else if (this.mode === "levels") this.showLevels();
      else if (this.mode === "store") this.showStore();
      else if (this.mode === "rewards") this.showRewards();
      else if (this.mode === "missions") this.showMissions();
      else if (this.mode === "achievements") this.showAchievements();
      else if (this.mode === "settings") this.showSettings();
      else if (this.mode === "start") this.showStart();
    });

    this.showIntro();
  }

  loadSave() {
    const base = {
      level: 1,
      coins: 20,
      diamonds: 0,
      selected: 8,
      unlocked: [0, 1, 2, 3, 4, 5, 6, 7, 8]
    };

    try {
      return { ...base, ...JSON.parse(localStorage.getItem(SAVE_KEY)) };
    } catch (e) {
      return base;
    }
  }

  saveGame() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
  }

  enterFullscreen() {
    if (this.fullscreenAsked) return;
    this.fullscreenAsked = true;

    if (!document.fullscreenElement &&
        document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().then(() => {
        if (screen.orientation?.lock) {
          screen.orientation.lock("landscape").catch(() => {});
        }
      }).catch(() => {});
    }
  }

  size() {
    return {
      w: this.scale.gameSize.width,
      h: this.scale.gameSize.height
    };
  }

  clear() {
    if (this.currentTimer) {
      this.currentTimer.remove();
      this.currentTimer = null;
    }
    this.tweens.killAll();
    this.root.removeAll(true);
  }

  text(x, y, value, size, color = "#f6e5bd", origin = 0.5) {
    const t = this.add.text(x, y, value, {
      fontFamily: "Arial",
      fontSize: size + "px",
      fontStyle: "bold",
      color,
      stroke: "#111522",
      strokeThickness: 3,
      align: "center",
      wordWrap: { width: this.size().w * 0.75 }
    }).setOrigin(origin);

    this.root.add(t);
    return t;
  }

  background(key) {
    const { w, h } = this.size();
    const bg = this.add.image(w / 2, h / 2, key);
    bg.setDisplaySize(w, h);
    this.root.add(bg);

    const shade = this.add.rectangle(
      w / 2, h / 2, w, h, 0x080d19, 0.30
    );
    this.root.add(shade);
  }

  panel(x, y, width, height, fill = 0x101c32) {
    const g = this.add.graphics();

    g.fillStyle(fill, 0.94);
    g.fillRoundedRect(x - width / 2, y - height / 2, width, height, 9);

    g.lineStyle(2, 0xd7b66d, 1);
    g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 9);

    g.lineStyle(1, 0xf5e1a5, 0.45);
    g.strokeRoundedRect(
      x - width / 2 + 5,
      y - height / 2 + 5,
      width - 10,
      height - 10,
      6
    );

    this.root.add(g);
    return g;
  }

  button(x, y, width, height, label, callback, symbol = "") {
    const g = this.add.graphics();

    g.fillStyle(0x101b30, 0.96);
    g.fillRoundedRect(x - width / 2, y - height / 2, width, height, 9);

    g.lineStyle(2, 0xd9b96f, 1);
    g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 9);

    g.fillStyle(0x9d783c, 0.7);
    g.fillTriangle(
      x - width / 2 + 10, y - height / 2 + 9,
      x - width / 2 + 25, y - height / 2 + 9,
      x - width / 2 + 10, y - height / 2 + 24
    );

    const t = this.add.text(x, y, symbol + label, {
      fontFamily: "Arial",
      fontSize: Math.max(13, Math.min(19, height * 0.36)) + "px",
      fontStyle: "bold",
      color: "#f8e8c4",
      align: "center"
    }).setOrigin(0.5);

    this.root.add([g, t]);

    const hit = this.add.rectangle(x, y, width, height, 0xffffff, 0);
    hit.setInteractive({ useHandCursor: true });
    this.root.add(hit);

    hit.on("pointerdown", callback);
    hit.on("pointerover", () => {
      g.clear();
      g.fillStyle(0x35445c, 1);
      g.fillRoundedRect(x - width / 2, y - height / 2, width, height, 9);
      g.lineStyle(3, 0xf5d58d, 1);
      g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 9);
    });
    hit.on("pointerout", () => {
      g.clear();
      g.fillStyle(0x101b30, 0.96);
      g.fillRoundedRect(x - width / 2, y - height / 2, width, height, 9);
      g.lineStyle(2, 0xd9b96f, 1);
      g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 9);
    });
  }

  header(title) {
    const { w } = this.size();
    this.text(w / 2, 43, title, 27, "#f7d88f");
    this.button(75, 43, 112, 40, "BACK", () => this.showMenu(), "‹  ");
  }

  showIntro(resetTimer = true) {
    this.clear();
    this.mode = "intro";
    this.background("opening");

    const { w, h } = this.size();

    this.text(w / 2, h * 0.82, "TAP TO ENTER", 21, "#ffe8b0");

    if (resetTimer) {
      this.currentTimer = this.time.delayedCall(2800, () => {
        if (this.mode === "intro") this.showMenu();
      });
    }
  }

  showMenu() {
    this.clear();
    this.mode = "menu";
    this.background("lobby");

    const { w, h } = this.size();
    const s = Math.min(w, h);

    // TOP PLAYER BAR
    this.panel(w * 0.16, 38, w * 0.28, 52);
    this.text(w * 0.16, 38, "PROFILE  •  LV " + this.save.level,
      Math.max(13, s * 0.034));

    this.panel(w * 0.57, 38, w * 0.19, 52);
    this.text(w * 0.57, 38, "GOLD  " + this.save.coins + "  +",
      Math.max(12, s * 0.031));

    this.panel(w * 0.81, 38, w * 0.21, 52);
    this.text(w * 0.81, 38, "DIAMONDS  " + this.save.diamonds + "  +",
      Math.max(11, s * 0.028));

    // LEFT NAVIGATION
    this.button(w * 0.15, h * 0.34, w * 0.27, 58,
      "CHARACTERS", () => this.showCharacters(), "✦  ");

    this.button(w * 0.15, h * 0.45, w * 0.27, 58,
      "STORE", () => this.showStore(), "◇  ");

    // RIGHT NAVIGATION
    this.button(w * 0.85, h * 0.25, w * 0.27, 47,
      "DAILY REWARDS", () => this.showRewards(), "✧  ");

    this.button(w * 0.85, h * 0.35, w * 0.27, 47,
      "MISSIONS", () => this.showMissions(), "⚔  ");

    this.button(w * 0.85, h * 0.45, w * 0.27, 47,
      "ACHIEVEMENTS", () => this.showAchievements(), "★  ");

    this.button(w * 0.85, h * 0.55, w * 0.27, 47,
      "SETTINGS", () => this.showSettings(), "⚙  ");

    // BOTTOM NAVIGATION
    this.button(w * 0.22, h * 0.91, w * 0.28, 55,
      "LEVELS", () => this.showLevels(), "◈  ");

    this.button(w * 0.75, h * 0.91, w * 0.34, 60,
      "START", () => this.showStart(), "⚔  ");
  }

  showCharacters() {
    this.clear();
    this.mode = "characters";
    this.background("lobby");

    const { w, h } = this.size();
    const s = Math.min(w, h);
    const i = this.save.selected;

    this.header("WARRIOR COLLECTION");

    // Character preview is ONLY on this screen.
    if (this.textures.exists("hero" + i)) {
      const hero = this.add.image(w / 2, h * 0.49, "hero" + i);
      hero.setScale(Math.min(w * 0.30 / hero.width, h * 0.55 / hero.height));
      this.root.add(hero);
    }

    this.text(w / 2, h * 0.80, NAMES[i], Math.max(17, s * 0.045), "#f7d88f");

    this.button(w * 0.17, h * 0.52, 95, 52, "◀",
      () => {
        this.save.selected = (i + FILES.length - 1) % FILES.length;
        this.saveGame();
        this.showCharacters();
      });

    this.button(w * 0.83, h * 0.52, 95, 52, "▶",
      () => {
        this.save.selected = (i + 1) % FILES.length;
        this.saveGame();
        this.showCharacters();
      });

    this.button(w / 2, h * 0.91, 220, 48,
      "SELECT WARRIOR", () => {
        this.saveGame();
        this.showMenu();
      });
  }

  showLevels() {
    this.clear();
    this.mode = "levels";
    this.background("lobby");

    const { w, h } = this.size();
    this.header("LEVEL SELECT");

    for (let i = 0; i < 10; i++) {
      const x = w * (0.16 + (i % 5) * 0.17);
      const y = h * (0.38 + Math.floor(i / 5) * 0.23);
      const level = i + 1;
      const unlocked = level <= this.save.level;

      this.button(x, y, w * 0.13, 65,
        unlocked ? "LEVEL " + level : "LOCKED",
        () => {
          if (unlocked) {
            this.save.level = level;
            this.saveGame();
            this.showStart();
          }
        }, unlocked ? "◇  " : "🔒 ");
    }
  }

  showStore() {
    this.simpleScreen("store", "WARRIOR STORE", [
      "CHARACTER COLLECTION",
      "GOLD: " + this.save.coins,
      "DIAMONDS: " + this.save.diamonds,
      "MORE ITEMS COMING SOON"
    ]);
  }

  showRewards() {
    this.simpleScreen("rewards", "DAILY REWARDS", [
      "DAILY LOGIN REWARD",
      "REWARD SYSTEM COMING SOON"
    ]);
  }

  showMissions() {
    this.simpleScreen("missions", "MISSIONS", [
      "DAILY MISSIONS",
      "BATTLE MISSIONS",
      "MISSION SYSTEM COMING SOON"
    ]);
  }

  showAchievements() {
    this.simpleScreen("achievements", "ACHIEVEMENTS", [
      "WARRIOR ACHIEVEMENTS",
      "ACHIEVEMENT SYSTEM COMING SOON"
    ]);
  }

  showSettings() {
    this.simpleScreen("settings", "SETTINGS", [
      "MUSIC",
      "SOUND",
      "DISPLAY",
      "SETTINGS OPTIONS COMING SOON"
    ]);
  }

  simpleScreen(mode, title, lines) {
    this.clear();
    this.mode = mode;
    this.background("lobby");

    const { w, h } = this.size();
    this.header(title);

    this.panel(w / 2, h / 2, w * 0.58, h * 0.48);

    lines.forEach((line, i) => {
      this.text(w / 2, h * (0.39 + i * 0.09), line, 18);
    });
  }

  showStart() {
    this.clear();
    this.mode = "start";
    this.background("lobby");

    const { w, h } = this.size();

    this.header("CAMPAIGN");

    this.panel(w / 2, h / 2, w * 0.58, h * 0.48);

    this.text(w / 2, h * 0.42, "READY FOR BATTLE?", 25, "#f7d88f");
    this.text(w / 2, h * 0.51,
      "SELECTED WARRIOR: " + NAMES[this.save.selected], 16);

    this.text(w / 2, h * 0.59,
      "LEVEL " + this.save.level, 18);

    this.button(w / 2, h * 0.70, 220, 52,
      "CONTINUE", () => this.showLevels(), "⚔  ");
  }
}

const config = {
  type: Phaser.AUTO,
  parent: document.body,
  backgroundColor: "#080914",
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: true
  },
  scene: [ShinobiGame]
};

new Phaser.Game(config);
