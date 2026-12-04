  

    /*
     * ===== ゲームデータ定義 =====
     * CHARACTERS: 選択できるキャラクターと能力
     * ENVIRONMENTS: フィールド環境と環境コンボ
     * FIELD_RULES: フィールド環境へ追加して適用する複合可能な効果
     * HAND_DATA: カード名・属性・攻撃力・CT・Lv.2/Lv.3効果
     * OD_META: オーバードライブの種類と必要チャージ
     */
    const CHARACTERS = {
      guardian:{name:"🛡️ ガーディアン",hpMod:2,maxHand:5,bonusChoices:3,desc:"初期HP+2 / 手札上限5枚"},
      trickster:{name:"🃏 トリックスター",hpMod:0,maxHand:6,bonusChoices:4,desc:"敗北ボーナスが4択"},
      chronomancer:{
        name:"⏳ クロノマンサー",hpMod:0,maxHand:6,bonusChoices:3,
        desc:"固有:初期グーがクロックグー / ランダム・選択:初期手札CT-1＆加速"
      },
      berserker:{name:"🔥 バーサーカー",hpMod:0,maxHand:6,bonusChoices:3,desc:"HP2以下で攻撃+1 / 被弾リスク注意"},
      charger:{name:"⚡ チャージャー",hpMod:0,maxHand:6,bonusChoices:3,desc:"あいこチャージ+2"},
      alchemist:{
        name:"🧪 アルケミスト",hpMod:0,maxHand:6,bonusChoices:3,
        desc:"固有:特殊手を初期所持 / ランダム・選択:特殊手+1＆錬成回数+1"
      },
      vampire:{name:"🧛 ヴァンパイア",hpMod:0,maxHand:6,bonusChoices:3,desc:"2ダメ以上でHP回復"},
      monk:{name:"🧘 モンク",hpMod:0,maxHand:6,bonusChoices:3,desc:"基本手のCTが0"}
    };
    const ENVIRONMENTS = {
      normal:{
        name:"☀️ 平穏フィールド",
        desc:"特殊ルールなし",
        comboShort:"平穏×特殊系: 自軍最高CTカード1枚のCT-1",
        comboDesc:"特殊系使用時、自軍で最もCTが長いカード1枚のCTを-1"
      },
      heat:{
        name:"🔥 灼熱フィールド",
        desc:"グー系の攻撃ダメージ+1",
        comboShort:"灼熱×パー系: 水蒸気爆発で双方1ダメ",
        comboDesc:"パー系使用時、水蒸気爆発が発生し自分と相手に1ダメージ"
      },
      haste:{
        name:"⚡ 加速フィールド",
        desc:"毎ターンのCT減少量が2",
        comboShort:"加速×特殊系: あいこチャージ+1",
        comboDesc:"特殊系使用時、あいこチャージ+1"
      },
      fog:{
        name:"🌫️ 濃霧フィールド",
        desc:"相手のCTと伏せ札属性は見えません",
        comboShort:"濃霧×チョキ系: 奇襲で勝利ダメ+1",
        comboDesc:"チョキ系で勝利時、奇襲ボーナスとしてダメージ+1"
      },
      seal:{
        name:"⚖️ 封印フィールド",
        desc:"特殊効果が無効",
        comboShort:"封印×グー系: 勝利ダメ+1",
        comboDesc:"グー系で勝利時、封印の重圧を押し切りダメージ+1"
      }
    };
    const ENV_KEYS = Object.keys(ENVIRONMENTS);
    const FIELD_RULES = {
      no_special: {
        name: "特殊カード禁止",
        rule: "特殊カードは使用不可"
      },
      rotating_ban: {
        name: "毎ターン1属性禁止",
        rule: "毎ターン、1属性が使用不可"
      },
      high_ct_limit: {
        name: "基本CT3以上禁止",
        rule: "基本CTが3以上のカードは使用不可"
      },
      no_tactics: {
        name: "OD・伏せ札禁止",
        rule: "オーバードライブと伏せ札は使用不可"
      }
    };
    const FIELD_RULE_KEYS = Object.keys(FIELD_RULES);
    function normalizeFieldRules(value) {
      if (value === "normal" || value == null) return [];
      const candidates = Array.isArray(value) ? value : [value];
      return [...new Set(candidates.filter(rule => FIELD_RULE_KEYS.includes(rule)))];
    }

    function resolveFieldRules(value) {
      if (value !== "random") return normalizeFieldRules(value);
      const options = [[], ...FIELD_RULE_KEYS.map(rule => [rule])];
      return options[Math.floor(Math.random() * options.length)];
    }

    function hasFieldRule(rule, gameState = state) {
      return Boolean(gameState && normalizeFieldRules(gameState.fieldRules).includes(rule));
    }

    function updateFieldRuleOptionButtons() {
      const selectedRules = config.fieldRules;
      const isRandom = selectedRules === "random";
      const rules = Array.isArray(selectedRules) ? selectedRules : [];
      document.querySelectorAll("#field-rule-options .opt-btn").forEach(button => {
        const rule = button.dataset.fieldRule;
        const active = rule === "random"
          ? isRandom
          : rule === "none"
            ? !isRandom && rules.length === 0
            : !isRandom && rules.includes(rule);
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    }

    const HAND_DATA = {
      // グー系
      "グー":{icon:"✊",type:"rock",power:1,damage:1,cooldown:1,desc:"通常のグー",lv2Desc:"攻2＋勝利時、相手全体CT+1",lv3Desc:"攻3＋勝利ダメ+1＋相手全体CT+1"},
      "パワーグー":{icon:"💪✊",type:"rock",power:2,damage:1,cooldown:2,desc:"攻2のグー系",lv2Desc:"攻2＋勝利ダメ+1",lv3Desc:"攻3＋勝利ダメ+1"},
      "ガードグー":{icon:"🛡️✊",type:"rock",power:1,damage:1,cooldown:2,desc:"勝利時に被ダメ1軽減",lv2Desc:"勝利時に被ダメ1軽減＋HP1回復",lv3Desc:"勝利時に被ダメ2軽減＋HP1回復"},
      "カウンターグー":{icon:"⚡✊",type:"rock",power:1,damage:1,cooldown:3,desc:"パー系に負けた時2ダメ反射",lv2Desc:"パー系に負けた時3ダメ反射",lv3Desc:"パー系に負けた時4ダメ反射＋CT-1"},
      "スタングー":{icon:"💫✊",type:"rock",power:1,damage:1,cooldown:3,desc:"勝利時に相手の出した手CT+1",lv2Desc:"勝利時に相手全体CT+1",lv3Desc:"勝利時に相手全体CT+2＋勝利ダメ+1"},
      "ドレイングー":{icon:"🩸✊",type:"rock",power:1,damage:1,cooldown:3,desc:"勝利時にHP1回復",lv2Desc:"勝利時にHP2回復",lv3Desc:"勝利時にHP2回復＋勝利ダメ+1"},
      "クロックグー":{icon:"⏰✊",type:"rock",power:1,damage:1,cooldown:2,desc:"使用時に他手札CT-1",lv2Desc:"使用時に他手札CT-2",lv3Desc:"使用時に他手札CT-2＋勝利ダメ+1"},
      "マグマパンチ":{icon:"🌋✊",type:"rock",power:2,damage:2,cooldown:2,stageEnv:"heat",desc:"攻2・2ダメ。「灼熱」へ変更",lv2Desc:"「灼熱」へ変更＋勝利ダメ+1",lv3Desc:"「灼熱」へ変更＋勝利ダメ+2＋相手CT+1"},
      "トライデントロック":{icon:"🔱✊",type:"rock",power:2,damage:1,cooldown:2,isNew:true,desc:"攻2。チョキ＆パー系に有利",lv2Desc:"CT-1＋攻3＋チョキ＆パー系に勝利ダメ+1",lv3Desc:"CT-1＋攻4＋チョキ・パー・特殊系に有利＋勝利ダメ+2＋相手全体CT+1"},
      "アイギスガード":{icon:"🛡️🪨",type:"rock",power:3,damage:1,cooldown:3,isNew:true,desc:"攻3。チョキ＆攻2以下に勝利＋勝利2ダメ",lv2Desc:"CT-1＋攻4＋チョキ＆攻3以下に勝利＋勝利2ダメ＋被ダメ1軽減",lv3Desc:"CT-1＋攻5＋チョキ＆攻4以下に勝利＋勝利3ダメ＋被ダメ1軽減＋相手全体CT+1"},

      // チョキ系
      "チョキ":{icon:"✌️",type:"scissors",power:1,damage:1,cooldown:1,desc:"通常のチョキ",lv2Desc:"勝利時、他手札CT-1＋チャージ+1",lv3Desc:"攻2＋勝利時、他手札CT-1＋チャージ+1"},
      "カウンターチョキ":{icon:"⚡",type:"scissors",power:1,damage:1,cooldown:3,desc:"グー系に負けた時2ダメ反射",lv2Desc:"CT-1＋グー系に負けた時3ダメ反射",lv3Desc:"CT-2＋グー系に負けた時4ダメ反射"},
      "リセットチョキ":{icon:"✨",type:"scissors",power:1,damage:1,cooldown:3,desc:"勝利時に自分の全CTを0",lv2Desc:"CT-1＋勝利時に全CT0＋2ダメ",lv3Desc:"CT-1＋勝利時に全CT0＋3ダメ"},
      "マグネットチョキ":{icon:"🧲",type:"scissors",power:1,damage:1,cooldown:3,desc:"次のターン、相手をチョキ系に固定",lv2Desc:"CT-1＋次相手チョキ固定＋勝利ダメ2",lv3Desc:"CT-1＋次相手チョキ固定＋勝利ダメ2＋相手CT+1"},
      "スティールチョキ":{icon:"🦊",type:"scissors",power:1,damage:1,cooldown:3,isNew:false,desc:"勝利時に相手全体のCT+2",lv2Desc:"勝利時に相手全体のCT+3",lv3Desc:"勝利時に相手全体のCT+3＋勝利ダメ+1"},
      "アサシンチョキ":{icon:"🗡️",type:"scissors",power:1,damage:1,cooldown:3,isNew:false,desc:"相手HPが自分より高い時、勝利ダメ+1",lv2Desc:"相手HPが自分以上なら勝利ダメ+2",lv3Desc:"相手HPが自分以上なら勝利ダメ+3"},
      "ミラージュチョキ":{icon:"🌀",type:"scissors",power:1,damage:1,cooldown:2,isNew:false,desc:"勝利時、ランダムな手札1枚のCTを0",lv2Desc:"CT-1＋勝利時に手札1枚のCTを0",lv3Desc:"CT-1＋勝利時に手札2枚のCTを0"},
      "ゲイルスラッシュ":{icon:"🌪️✌️",type:"scissors",power:2,damage:1,cooldown:2,isNew:false,stageEnv:"haste",stageOnWin:true,desc:"攻2。勝利時に「加速」へ変更",lv2Desc:"勝利時に「加速」へ変更＋他手札CT-1",lv3Desc:"勝利時に「加速」へ変更＋勝利ダメ+1＋他手札CT-1"},
      "シザースエッジ":{icon:"🗡️✌️",type:"scissors",power:2,damage:1,cooldown:2,isNew:true,desc:"攻2のチョキ系",lv2Desc:"CT-1＋パー＆特殊系に勝利＋勝利ダメ+1",lv3Desc:"CT-1＋パー＆特殊系に勝利＋勝利ダメ+2＋相手全体CT+1"},

      // パー系
      "パー":{icon:"🖐️",type:"paper",power:1,damage:1,cooldown:1,desc:"通常のパー",lv2Desc:"勝利時、HP1回復＋被ダメ1軽減",lv3Desc:"攻2＋勝利時、HP1回復＋被ダメ1軽減＋勝利ダメ+1"},
      "トゲパー":{icon:"🌵",type:"paper",power:1,damage:1,cooldown:2,desc:"負けても1ダメ反撃",lv2Desc:"負けても2ダメ反撃",lv3Desc:"負けても2ダメ反撃＋勝利ダメ+1"},
      "ヒールパー":{icon:"💚",type:"paper",power:1,damage:1,cooldown:3,desc:"勝利時にHP1回復",lv2Desc:"CT-1＋勝利時にHP2回復",lv3Desc:"CT-1＋勝利時にHP2回復＋勝利ダメ+1"},
      "フリーズパー":{icon:"❄️",type:"paper",power:1,damage:1,cooldown:2,desc:"使用時に相手全体のCT+1",lv2Desc:"使用時に相手全体のCT+2",lv3Desc:"相手全体のCT+2＋勝利ダメ+1"},
      "ブレイクパー":{icon:"💥",type:"paper",power:1,damage:1,cooldown:2,desc:"固定無視（固定中勝利で勝利ダメ+1）",lv2Desc:"CT-1＋固定無視＋固定中勝利で3ダメ",lv3Desc:"CT-1＋固定無視＋固定中勝利で4ダメ"},
      "ウェーブパー":{icon:"🌊",type:"paper",power:1,damage:1,cooldown:3,isNew:false,desc:"次のターン、相手をパー系に固定",lv2Desc:"次相手パー固定＋勝利ダメ2",lv3Desc:"次相手パー固定＋勝利ダメ2＋相手CT+1"},
      "ドレインパー":{icon:"🦇",type:"paper",power:1,damage:1,cooldown:2,isNew:false,desc:"勝利時、与ダメの半分（切上・最大2）HP回復",lv2Desc:"CT-1＋与ダメの半分（切上・最大3）HP回復",lv3Desc:"CT-1＋与ダメの半分（切上・最大4）HP回復"},
      "フォグカーテン":{icon:"🌫️🖐️",type:"paper",power:2,damage:1,cooldown:2,isNew:false,stageEnv:"fog",desc:"攻2。使用時に「濃霧」へ変更",lv2Desc:"「濃霧」へ変更＋被ダメ1軽減",lv3Desc:"「濃霧」へ変更＋被ダメ2軽減＋勝利ダメ+1"},
      "バブルリバース":{icon:"🫧🖐️",type:"paper",power:1,damage:1,cooldown:3,isNew:true,desc:"攻1のパー系",lv2Desc:"CT-1＋直前敗北時グー＆チョキに勝利＋勝利ダメ+1＋HP1回復",lv3Desc:"CT-1＋直前敗北時グー＆チョキに勝利＋勝利ダメ+2＋HP1回復"},

      // 特殊系
      "バリア":{icon:"🛡️",type:"special",power:0,damage:0,cooldown:2,desc:"被ダメを0にする",lv2Desc:"CT-1＋被ダメ0＋HP1回復",lv3Desc:"CT-1＋被ダメ0＋HP2回復"},
      "ミラー":{icon:"🪞",type:"special",power:0,damage:0,cooldown:2,desc:"強制的にあいこ",lv2Desc:"CT-1＋強制あいこ＋チャージ+1",lv3Desc:"CT-1＋強制あいこ＋チャージ+2"},
      "ボム":{icon:"💣",type:"special",power:0,damage:1,cooldown:3,desc:"確定勝利＋自分1ダメ",lv2Desc:"相手2ダメ＋自分1ダメ",lv3Desc:"相手3ダメ＋自分1ダメ"},
      "アンカー":{icon:"⚓",type:"special",power:0,damage:1,cooldown:2,desc:"固定無視＋特殊無効＋相手1ダメ",lv2Desc:"CT-1＋固定無視＋特殊無効＋相手2ダメ",lv3Desc:"CT-1＋固定無視＋特殊無効＋相手3ダメ"},
      "呪いの人形":{icon:"🩸",type:"special",power:0,damage:1,cooldown:2,desc:"自分1ダメ＋相手1ダメ",lv2Desc:"CT-1＋自分1ダメ＋相手2ダメ",lv3Desc:"CT-1＋自分1ダメ＋相手3ダメ"},
      "ファントム":{icon:"🎭",type:"special",power:0,damage:0,cooldown:3,desc:"相手の手に変身してバトル",lv2Desc:"変身＋与ダメ・回復+1",lv3Desc:"変身＋与ダメ・回復+2"},
      "イージス":{icon:"🔰",type:"special",power:0,damage:0,cooldown:3,isNew:false,desc:"被ダメ0＋次ターン相手をランダム固定",lv2Desc:"被ダメ0＋次相手ランダム固定＋HP1回復",lv3Desc:"被ダメ0＋次相手ランダム固定＋HP2回復"},
      "カオスダイス":{icon:"🎰",type:"special",power:0,damage:2,cooldown:3,isNew:false,desc:"50%で相手2ダメ／50%で自分1ダメ",lv2Desc:"65%で相手2ダメ／35%で自分1ダメ",lv3Desc:"75%で相手3ダメ／25%で自分1ダメ"},

      "ソーラーフレア":{icon:"☀️🔥",type:"special",power:0,damage:1,cooldown:3,isNew:false,stageEnv:"heat",desc:"「灼熱」へ変更＋勝利ダメ+1",lv2Desc:"「灼熱」へ変更＋全手札CT-1＋勝利ダメ+1",lv3Desc:"「灼熱」へ変更＋勝利ダメ+2＋相手全体CT+1"},
      "ストームボルテックス":{icon:"⚡🌪️",type:"special",power:0,damage:1,cooldown:3,isNew:false,stageEnv:"haste",desc:"「加速」へ変更＋自分手札CT-1",lv2Desc:"「加速」へ変更＋相手CT+1＋自分手札CT-1",lv3Desc:"「加速」へ変更＋全手札CT-1＋相手全体CT+2"},
      "ミストヴェール":{icon:"🌫️🫧",type:"special",power:0,damage:0,cooldown:3,isNew:false,stageEnv:"fog",desc:"「濃霧」へ変更＋次被ダメ1軽減",lv2Desc:"「濃霧」へ変更＋次被ダメ1軽減＋チャージ+1",lv3Desc:"「濃霧」へ変更＋次被ダメ2軽減＋チャージ+2"},
      "シールディクリー":{icon:"⚖️🔮",type:"special",power:0,damage:1,cooldown:3,isNew:false,stageEnv:"seal",desc:"「封印」へ変更＋自分の固定解除",lv2Desc:"「封印」へ変更＋固定解除＋HP1回復",lv3Desc:"「封印」へ変更＋固定解除＋HP2回復＋勝利ダメ+1"},
      "シャッフルプリズム":{icon:"🌈🔮",type:"special",power:0,damage:1,cooldown:3,isNew:false,stageEnv:"random_other",desc:"別環境へ変更＋勝利ダメ+1",lv2Desc:"別環境へ変更＋勝利ダメ+2＋チャージ+1",lv3Desc:"別環境へ変更＋勝利ダメ+3＋全手札CT-1"},
      "イクリプスゲイト":{icon:"🌑⚖️",type:"special",power:0,damage:0,cooldown:3,isNew:false,stageEnv:"seal",desc:"「封印」へ変更＋互いの固定解除",lv2Desc:"「封印」へ変更＋双方固定解除＋勝利ダメ+1",lv3Desc:"「封印」へ変更＋双方固定解除＋勝利ダメ+2＋HP1回復"},
      "ミラージュフィールド":{icon:"🌀🌫️",type:"special",power:0,damage:0,cooldown:3,isNew:false,stageEnv:"fog",desc:"「濃霧」へ変更＋相手手札1枚のCT+1",lv2Desc:"「濃霧」へ変更＋相手全体CT+1",lv3Desc:"「濃霧」へ変更＋相手全体CT+2＋勝利ダメ+1"},
      "デュアルブレイカー":{icon:"⚔️🔮",type:"special",power:0,damage:2,cooldown:3,isNew:true,desc:"指定2属性命中で2ダメ勝利＋自分の固定解除。外れ時はあいこ＋通常分に加えてチャージ+1",lv2Desc:"CT-1＋指定2属性命中で3ダメ勝利＋自分の固定解除。外れ時はあいこ＋通常分に加えてチャージ+1",lv3Desc:"CT-1＋指定2属性命中で4ダメ勝利＋自分の固定解除＋相手全体CT+1。外れ時はあいこ＋通常分に加えてチャージ+1"},
      "ミラーウォール":{icon:"🪞🛡️",type:"special",power:2,damage:1,cooldown:2,isNew:true,desc:"相手直前属性または攻2以上で反射勝利1ダメ",lv2Desc:"CT-1＋相手直前属性と攻2以上の両方一致で反射勝利2ダメ",lv3Desc:"CT-1＋両条件一致で反射勝利3ダメ＋相手全体CT+1"},

      // 敵手札に干渉
      "スカウトアイ":{icon:"👁️",type:"special",power:0,damage:0,cooldown:2,isNew:true,desc:"2ターン相手の手札CTと伏せ札を看破（濃霧貫通）＋相手最高CT+1",lv2Desc:"CT-1＋3ターン看破＋相手全体CT+1",lv3Desc:"CT-1＋永続看破＋相手全体CT+2＋勝利ダメ+1"},
      "ジャミングロック":{icon:"⛓️✌️",type:"scissors",power:1,damage:1,cooldown:3,isNew:true,desc:"勝利時、相手のCT1以上の手札1枚のCT+1",lv2Desc:"勝利時、相手のCT1以上の全手札CT+1＋勝利ダメ+1",lv3Desc:"勝利時、相手のCT1以上の全手札CT+2＋勝利ダメ+1"},
      "ファントムシーフ":{icon:"🃏✨",type:"special",power:0,damage:0,cooldown:3,isNew:true,desc:"相手の手札1枚をコピー獲得（所持中なら合成進化）",lv2Desc:"CT-1＋相手の手札1枚をコピー＋相手元カードCT+1",lv3Desc:"CT-1＋相手の手札1枚を奪取（相手から消去し自分へ追加）"},
      "ハンデスアイ": {icon: "👁️",type: "special",power: 0,damage: 1,cooldown: 3,isNew: true,desc: "相手の手札すべてを確認し、その中からランダムに1枚を削除する（相手の手札が1枚以下の場合は削除不可）。勝利時1ダメージ。",lv2Desc: "相手の手札すべてを確認し、その中からランダムに1枚を削除する（相手の手札が1枚以下の場合は削除不可）。勝利時2ダメージ。",lv3Desc: "相手の手札すべてを確認し、その中からランダムに1枚を削除する（CT3→2）。勝利時2ダメージ。"},
    };

    /*
     * ここから下はカード定義をゲーム内で使いやすくするための索引です。
     * SPECIAL_POOLは基本3手以外、CARD_POOLは全カード、TYPE_JPは属性の表示名を表します。
     * cooldown等の補正対象リストとOD_METAも、対戦処理・ヘルプ表示から共通参照します。
     */
    const SPECIAL_POOL = Object.keys(HAND_DATA).filter(k => !["グー","チョキ","パー"].includes(k));
    const CARD_POOL = Object.keys(HAND_DATA);
    const TYPE_JP = {rock:"グー系",scissors:"チョキ系",paper:"パー系",special:"特殊系"};
    const ALL_ATTR_KEYS = ["rock", "scissors", "paper", "special"];
    const TYPE_ORDER = {rock:1, scissors:2, paper:3, special:4};
    const BASIC_HANDS = ["グー", "チョキ", "パー"];
    const LV2_CD_REDUCED = [
      "ヒールパー","バリア","カウンターチョキ","ミラー","リセットチョキ",
      "マグネットチョキ","ブレイクパー",
      "アンカー","呪いの人形","ミラージュチョキ","ドレインパー",
      "トライデントロック","デュアルブレイカー","シザースエッジ","バブルリバース","ミラーウォール","アイギスガード",
      "スカウトアイ","ファントムシーフ"
    ];

    const OD_META = {
      none: { cost: 0, label: "OFF（通常チャージ）", desc: "勝利時にチャージ分の追加ダメージ" },
      break_haste: { cost: 3, label: "⚡ ブレイク＆ヘイスト(3)", desc: "自分の行動固定を解除し、手札全体のCTを-1" },
      overkill: { cost: 3, label: "💥 オーバーキル(3)", desc: "次の勝利ダメージ+2（防御結界・軽減を貫通）" },
      reload_draw: { cost: 4, label: "🔄 リロード＆ドローOD(4)", desc: "手札1枚のCTを0にし、試合継続時にボーナス選択枠を1つ獲得" }
    };

    /*
     * configはタイトル画面でユーザーが選ぶ「次の対戦の設定」です。
     * stateは開始後の「現在の対戦そのもの」の状態で、対戦開始時に作り直します。
     * UIだけの一時選択（伏せ札モードや選択中ODなど）はuiStateへ分けています。
     */
    let config = {
      char:"random", cpuChar:"random", envMode:"random", fieldRules:[], maxHp:5, maxTurns:0,
      initialHandMode:"normal", draftMode:"off", p2pTurnLimit:30
    };
    let state = {};
    let reducedEffects = false;
    let helpFilterType = "all", helpSearchQuery = "";
    let lastShownEnv = null;
    let envCutinTimer = null;
    let clashAnimationTimer = null;
    let damageBreakdownTimer = null;
    let evolutionCutinTimer = null;
    let cardPreviewTimer = null;
    let cardPreviewLongPress = false;
    let evolvedCardVisual = null;

    const uiState = {
      // 以下は画面操作の途中状態。ゲーム上のHP・手札・チャージはstate側で管理します。
      setSecretMode: false,
      selectedOd: "none",
      dualTargets: ["rock", "scissors"],
      forgeUsesLeft: 2,
      afterForgeCallback: null,
      hitstopTimer: null,
      handSort: "default",
      handFilter: "all",
      draftPool: [],
      draftSelected: [],
      draftOnComplete: null
    };

    //　事前手札選択
    const CUSTOM_HAND_STORAGE_KEY = 'janken_saved_custom_hand_v1';

    let selectedCustomSlots = {
        rock: null,
        scissors: null,
        paper: null,
        special: null
    };

    function ensureCustomHandModalBody() {
      const modal = document.getElementById("hand-select-modal");
      if (!modal) return null;
      const content = modal.querySelector(".modal-content");
      if (!content) return null;

      if (!document.getElementById("custom-hand-count")) {
        const countEl = document.createElement("p");
        countEl.id = "custom-hand-count";
        countEl.style.marginTop = "8px";
        const actions = content.querySelector(".modal-actions");
        if (actions) content.insertBefore(countEl, actions);
        else content.appendChild(countEl);
      }
      return modal;
    }

    function updateCustomHandPreviewBadge() {
      const statusEl = document.getElementById("custom-hand-status");
      if (!statusEl) return;
      statusEl.textContent = isValidCustomHand() ? "編成済み" : "未編成";
    }

    // 1. 保存データの読み込み・保存
    function loadSavedCustomHand() {
        try {
            const raw = localStorage.getItem(CUSTOM_HAND_STORAGE_KEY);
            if (raw) {
                selectedCustomSlots = { ...selectedCustomSlots, ...JSON.parse(raw) };
            }
        } catch (e) {
            console.warn('カスタム手札の読み込みに失敗:', e);
        }
        updateCustomHandPreviewBadge();
    }

    function saveCustomHand() {
        localStorage.setItem(CUSTOM_HAND_STORAGE_KEY, JSON.stringify(selectedCustomSlots));
    }

    // 2. カテゴリ別フィルタリング（基本 CT 3 以上は手札全体で 1 枚まで）
    function getSelectableCardsByCategory(allCards) {
        return {
            rock: allCards.filter(c => c.type === 'rock'),
            scissors: allCards.filter(c => c.type === 'scissors'),
            paper: allCards.filter(c => c.type === 'paper'),
            special: allCards.filter(c => c.type === 'special')
        };
    }

    function isValidCustomHand(slots = selectedCustomSlots) {
        const expectedTypes = { rock: "rock", scissors: "scissors", paper: "paper", special: "special" };
        let highCooldownCount = 0;
        for (const [slot, type] of Object.entries(expectedTypes)) {
            const selected = slots?.[slot];
            const info = selected && HAND_DATA[selected.name];
            if (!info || info.type !== type) return false;
            const baseCooldown = Number(info.cooldown);
            if (!Number.isFinite(baseCooldown) || baseCooldown < 0) return false;
            if (baseCooldown >= 3) highCooldownCount += 1;
        }
        return highCooldownCount <= 1;
    }

    function getCustomHandSelectionNames() {
      if (!isValidCustomHand()) return null;
      return {
        rock: selectedCustomSlots.rock.name,
        scissors: selectedCustomSlots.scissors.name,
        paper: selectedCustomSlots.paper.name,
        special: selectedCustomSlots.special.name
      };
    }

    function createCustomHandDeck(selection = getCustomHandSelectionNames()) {
      if (!selection || typeof selection !== "object") return null;
      const expectedTypes = { rock: "rock", scissors: "scissors", paper: "paper", special: "special" };
      const normalizedSelection = {};
      for (const [slot, type] of Object.entries(expectedTypes)) {
        const name = typeof selection[slot] === "string" ? selection[slot] : selection[slot]?.name;
        const info = HAND_DATA[name];
        if (!name || !info || info.type !== type) return null;
        normalizedSelection[slot] = { name, type, cooldown: info.cooldown };
      }
      if (!isValidCustomHand(normalizedSelection)) return null;
      return Object.values(normalizedSelection).map(card => createCardObj(card.name, 1, 0, 0));
    }

    // 3. タイトル画面側の選択中手札プレビュー更新
      /* =========================================================
      [修正箇所] 事前手札選択モーダル（#hand-select-modal）の状態管理・開閉・選択・確定
      [修正内容]
        1. maxCount を customHandMaxCount で一元管理し、渡し忘れによるズレを防止
        2. 各カードに一意の _handSelectKey を付与し、重複名・並び順変化での誤選択を防止
        3. モーダルクローズ時は選択状態のみクリアし、オープン時にコールバックを確実にセット
        4. クリック時は対象ボタンの selected クラスと枚数表示のみ更新するよう軽量化
      ========================================================= */
      let customHandPool = [];
      let selectedCustomHandKeys = [];
      let customHandMaxCount = 5;
      let onCustomHandConfirmedCallback = null;

      function openCustomHandModal(cards = [], maxCount = 5, onConfirm = null) {
        customHandMaxCount = Number.isFinite(Number(maxCount)) && Number(maxCount) > 0 ? Number(maxCount) : 5;
        customHandPool = (Array.isArray(cards) ? cards : []).map((card, index) => ({
          ...card,
          _handSelectKey: card?._handSelectKey ?? `${String(card?.id ?? card?.name ?? "card")}__${index}`,
        }));
        selectedCustomHandKeys = customHandPool
          .filter(card => selectedCustomSlots[card.type]?.name === card.name)
          .map(card => card._handSelectKey);
        onCustomHandConfirmedCallback = typeof onConfirm === "function" ? onConfirm : null;

        const modal = document.getElementById("hand-select-modal");
        if (!modal) return;

        // This modal is opened directly from the setup button, so bind its
        // actions here instead of relying on the otherwise-unused initializer.
        const cancelBtn = document.getElementById("cancel-custom-hand-btn");
        const confirmBtn = document.getElementById("confirm-custom-hand-btn");
        if (cancelBtn) cancelBtn.onclick = closeCustomHandModal;
        if (confirmBtn) confirmBtn.onclick = confirmCustomHandSelection;

        renderCustomHandGrid();
        updateCustomHandStatus();
        modal.classList.remove("hidden");
      }

      function closeCustomHandModal() {
        const modal = document.getElementById("hand-select-modal");
        if (modal) {
          modal.classList.add("hidden");
        }
        selectedCustomHandKeys = [];
      }

      function renderCustomHandGrid() {
        const categories = getSelectableCardsByCategory(customHandPool);
        Object.entries(categories).forEach(([type, cards]) => {
          const pool = document.getElementById(`custom-pool-${type}`);
          if (!pool) return;
          pool.replaceChildren();

          cards.forEach(card => {
            const cardKey = card._handSelectKey;
            const isSelected = selectedCustomHandKeys.includes(cardKey);
            const highCooldownCard = customHandPool.find(item =>
              selectedCustomHandKeys.includes(item._handSelectKey) &&
              Number(item.ct ?? item.cooldown ?? item.cost ?? 0) >= 3
            );
            const cardCooldown = Number(card.ct ?? card.cooldown ?? card.cost ?? 0);
            const isBlockedByCooldownLimit = !isSelected && cardCooldown >= 3 &&
              highCooldownCard && highCooldownCard.type !== type;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "custom-hand-card";
            btn.dataset.cardKey = cardKey;
            btn.setAttribute("aria-pressed", String(isSelected));
            if (isSelected) btn.classList.add("selected");
            if (isBlockedByCooldownLimit) {
              btn.setAttribute("aria-disabled", "true");
              btn.classList.add("blocked-by-cooldown-limit");
              btn.setAttribute("aria-label", `${card.name}、基本CT${cardCooldown}T。基本CT3以上のカードは1枚までのため選択できません`);
            }

            const titleEl = document.createElement("strong");
            titleEl.textContent = card.name ?? "名称未設定";
            const costEl = document.createElement("span");
            costEl.textContent = `基本CT: ${card.ct ?? card.cooldown ?? 0}T`;
            btn.append(titleEl, costEl);
            if (isBlockedByCooldownLimit) {
              const limitEl = document.createElement("span");
              limitEl.className = "custom-hand-card-limit";
              limitEl.textContent = "選択不可";
              btn.appendChild(limitEl);
            }

            const showPreviewAfterDelay = () => {
              clearTimeout(cardPreviewTimer);
              cardPreviewTimer = setTimeout(() => showCustomHandCardPreview(card, btn), 500);
            };
            btn.addEventListener("pointerenter", event => {
              if (event.pointerType === "mouse") showPreviewAfterDelay();
            });
            btn.addEventListener("pointerleave", hideCardPreview);
            btn.addEventListener("focus", showPreviewAfterDelay);
            btn.addEventListener("blur", hideCardPreview);

            btn.addEventListener("click", () => {
              if (isBlockedByCooldownLimit) return;
              hideCardPreview();
              const selectedIndex = selectedCustomHandKeys.indexOf(cardKey);
              if (selectedIndex >= 0) {
                selectedCustomHandKeys.splice(selectedIndex, 1);
              } else {
                const currentCategoryCard = customHandPool.find(item =>
                  item.type === type && selectedCustomHandKeys.includes(item._handSelectKey)
                );
                if (currentCategoryCard) {
                  selectedCustomHandKeys = selectedCustomHandKeys.filter(key => key !== currentCategoryCard._handSelectKey);
                }
                if (selectedCustomHandKeys.length >= customHandMaxCount) return;
                const candidateCooldown = Number(card.ct ?? card.cooldown ?? card.cost ?? 0);
                const hasHighCooldownCard = customHandPool.some(item =>
                  selectedCustomHandKeys.includes(item._handSelectKey) &&
                  Number(item.ct ?? item.cooldown ?? item.cost ?? 0) >= 3
                );
                if (candidateCooldown >= 3 && hasHighCooldownCard) {
                  showToast("基本CT3以上のカードは1枚まで選べます。");
                  return;
                }
                selectedCustomHandKeys.push(cardKey);
              }
              renderCustomHandGrid();
              updateCustomHandStatus();
            });

            pool.appendChild(btn);
          });
        });
      }

      function showCustomHandCardPreview(card, anchor) {
        const preview = document.getElementById("card-preview");
        const info = HAND_DATA[card.name];
        if (!preview || !info) return;

        preview.replaceChildren();
        const heading = document.createElement("strong");
        heading.textContent = `${info.icon} ${card.name} — Lv.1`;
        preview.appendChild(heading);

        const addDetail = (label, text) => {
          if (!text) return;
          const row = document.createElement("div");
          row.style.marginTop = "5px";
          const labelEl = document.createElement("strong");
          labelEl.textContent = `${label}: `;
          row.append(labelEl, document.createTextNode(text));
          preview.appendChild(row);
        };
        addDetail("基本効果", info.desc);
        addDetail("レベル2", info.lv2Desc);
        addDetail("レベル3", info.lv3Desc);
        addDetail("基本CT", `${info.cooldown}T`);

        preview.style.display = "block";
        preview.style.zIndex = "1101";
        preview.style.maxHeight = "65vh";
        preview.style.overflowY = "auto";
        const rect = anchor.getBoundingClientRect();
        const width = Math.min(316, window.innerWidth - 16);
        const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
        const below = rect.bottom + 8;
        const previewHeight = preview.getBoundingClientRect().height;
        const top = below + previewHeight <= window.innerHeight - 8
          ? below
          : Math.max(8, rect.top - previewHeight - 8);
        preview.style.left = `${left}px`;
        preview.style.top = `${top}px`;
      }

      function updateCustomHandStatus() {
        const countEl = document.getElementById("custom-hand-count");
        const confirmBtn = document.getElementById("confirm-custom-hand-btn");
        const chosen = customHandPool.filter(card => selectedCustomHandKeys.includes(card._handSelectKey));
        const highCooldownCard = chosen.find(card => Number(card.ct ?? card.cooldown ?? card.cost ?? 0) >= 3);
        const limitNotice = document.getElementById("custom-hand-ct-limit-notice");
        if (limitNotice) {
          limitNotice.textContent = highCooldownCard
            ? `「${highCooldownCard.name}」を選択中です。ほかの基本CT3以上のカードは暗く表示され、選択できません。`
            : "基本CT3以上のカードは、手札全体で1枚まで選べます。";
          limitNotice.classList.toggle("hidden", !highCooldownCard);
        }
        const slots = {
          rock: chosen.find(card => card.type === "rock") || null,
          scissors: chosen.find(card => card.type === "scissors") || null,
          paper: chosen.find(card => card.type === "paper") || null,
          special: chosen.find(card => card.type === "special") || null,
        };
        const isComplete = selectedCustomHandKeys.length === customHandMaxCount && isValidCustomHand(slots);
        if (countEl) {
          countEl.textContent = `${selectedCustomHandKeys.length} / ${customHandMaxCount} 枚選択中（各属性から1枚ずつ）`;
        }
        if (confirmBtn) {
          confirmBtn.disabled = !isComplete;
        }
      }

      function confirmCustomHandSelection() {
        const chosenCards = customHandPool
          .filter((card) => selectedCustomHandKeys.includes(card._handSelectKey))
          .map(({ _handSelectKey, ...cleanCard }) => cleanCard); // [修正内容] 一時キーを除去して元のカード構造を維持
        if (!isValidCustomHand({
          rock: chosenCards.find(card => card.type === "rock") || null,
          scissors: chosenCards.find(card => card.type === "scissors") || null,
          paper: chosenCards.find(card => card.type === "paper") || null,
          special: chosenCards.find(card => card.type === "special") || null,
        })) return;

        const callback = onCustomHandConfirmedCallback;
        onCustomHandConfirmedCallback = null;
        closeCustomHandModal();

        if (typeof callback === "function") {
          callback(chosenCards);
        }
      }

      function initCustomHandModalEvents(allCards = [], maxCount = 5, onConfirm = null) {
        customHandPool = Array.isArray(allCards) ? allCards : [];
        customHandMaxCount = Number.isFinite(Number(maxCount)) && Number(maxCount) > 0 ? Number(maxCount) : 5;
        onCustomHandConfirmedCallback = typeof onConfirm === "function" ? onConfirm : null;

        const closeBtn = document.getElementById("close-hand-modal-btn");
        const cancelBtn = document.getElementById("cancel-custom-hand-btn");
        const confirmBtn = document.getElementById("confirm-custom-hand-btn");
        const modal = document.getElementById("hand-select-modal");

        if (closeBtn) closeBtn.onclick = closeCustomHandModal;
        if (cancelBtn) cancelBtn.onclick = closeCustomHandModal;
        if (confirmBtn) confirmBtn.onclick = confirmCustomHandSelection;

        if (modal && !modal.dataset.backdropBound) {
          modal.dataset.backdropBound = "true";
          modal.addEventListener("click", (e) => {
            if (e.target === modal) closeCustomHandModal();
          });
        }

        updateCustomHandStatus();
      }

    // 5. ゲームモードが「手札選択（custom）」のときに手札を適用
    function applyCustomHandIfSelected(gameMode, fallbackDeckGenerator) {
        if (gameMode === 'custom' || gameMode === 'select') {
            const customDeck = createCustomHandDeck();
            if (!customDeck) {
                alert('事前手札が未編成のため、先に「事前手札を編成する」から4枚選択してください。');
                return null;
            }
            return customDeck;
        }
        return fallbackDeckGenerator();
    }

    /*
     * 実戦型チュートリアルの進行表です。1要素が1画面/1操作に対応します。
     * typeは進め方（説明だけ、カードを出す、ボーナス選択など）を決め、
     * playerCard/cpuCard/outcomeは練習用の対戦内容、requiredOdは必須のODを指定します。
     * startChargeやgrantCardはその段階で必要になる資源・カードを用意するための指定です。
     * 表示文と実際の操作制限の両方がこの表を参照するため、順番を変えるときは一要素単位で扱います。
     * 各段階の開始時点を保存し、前へ戻る操作で対戦状況ごと復元します。
     */
    const TUTORIAL_PRACTICE_STEPS = [
      {
        type: "notice",
        showPins: true,
        title: "①〜④ 画面の4つの場所をおぼえよう",
        actionHint: "画面の4か所に表示された番号を確認して「次へ」を押してください。",
        description: "① 最上段：今のフィールド効果とチャージ数 ② 上段：相手のHPと手札 ③ 中央：勝負の結果とログ ④ 下段：自分のHPと出すカード"
      },
      {
        type: "play",
        playerCard: "グー",
        cpuCard: "チョキ",
        outcome: "player",
        focusSelector: "#player-hand",
        title: "基本のジャンケン：グーで勝とう",
        actionHint: "光っている「✊ グー」をクリックして出してください。",
        description: "相手は「✌️ チョキ」を出してきます。基本の相性は普通のジャンケンと同じ（グー ＞ チョキ ＞ パー ＞ グー）です。"
      },
      {
        type: "play",
        playerCard: "チョキ",
        cpuCard: "パー",
        outcome: "player",
        focusSelector: "#player-hand",
        title: "CT（クールタイム）と次の手",
        actionHint: "光っている「✌️ チョキ」をクリックしてください。",
        description: "さっき使った「グー」に『⏳ CT 1』がつきました。CTが0になるまでそのカードは使えません。ターンが進むとCTが1ずつ減ります。"
      },
      {
        type: "play",
        playerCard: "パー",
        cpuCard: "グー",
        outcome: "player",
        cpuBonus: "ヒールパー",
        focusSelector: "#player-hand",
        title: "相性の一周と「敗北ボーナス」",
        actionHint: "光っている「🖐️ パー」をクリックして勝ちましょう。",
        description: "パーはグーに勝ちます。このゲームでは、ターンに負けた側が新しいカード（敗北ボーナス）を1枚もらえます。"
      },
      {
        type: "notice",
        focusSelector: "#cpu-hand",
        title: "相手の手札が増えました",
        actionHint: "上段（相手の手札）に「💚 ヒールパー」が増えたのを確認して「次へ」を押してください。",
        description: "負けた相手が敗北ボーナスを受け取り、手札が4枚になりました。負けてもデッキを強化して逆転できる仕組みです。"
      },
      {
        type: "play",
        playerCard: "グー",
        cpuCard: "パー",
        outcome: "cpu",
        playerBonus: true,
        focusSelector: "#player-hand",
        title: "わざと負けてボーナスをもらおう",
        actionHint: "光っている「✊ グー」を出して、相手のパーに負けてみましょう。",
        description: "自分が負けたときも、同じように敗北ボーナスを選べます。"
      },
      {
        type: "bonusChoice",
        bonusPool: BASIC_HANDS,
        checkpointAfter: true, // ★ここで基礎編完了の区切りを出す
        title: "カードの「合成進化（Lvアップ）」",
        actionHint: "表示された3枚の中から、好きなカードを1枚クリックしてください。",
        description: "すでに持っているカードを選ぶと、手札の枠を使わずに『Lv.2』へ合体進化し、威力アップ＆CT短縮されます！"
      },
      // --- ここから応用編 ---
      {
        type: "chargeDraw",
        startCharge: 2,
        unlockOd: true,
        focusSelector: "#btn-charge-draw",
        title: "【応用1】チャージを使って特殊カードを引く",
        actionHint: "光っている「🃏 チャージドロー(2)」を押してください。",
        description: "あいこ等でたまる「⚡チャージ」を2つ使うと、強力な特殊カードを1枚手札に加えられます。"
      },
      {
        type: "forge",
        unlockOd: true,
        focusSelector: "#btn-open-forge",
        title: "【応用2】いらないカードを「錬成」する",
        actionHint: "光っている「⚗️ 錬成」を押し、さっき引いた特殊カードを素材に選んでください。",
        description: "手札を1枚消費して、別のランダムな特殊カードに作り変えます（1バトル2回まで）。"
      },
      {
        type: "overdrive",
        startCharge: 4,
        playerCard: "パー",
        cpuCard: "グー",
        outcome: "player",
        requiredOd: "reload_draw",
        odBonus: true,
        unlockOd: true,
        focusSelector: ".tactical-row",
        title: "【応用3】オーバードライブ：リロード＆ドロー",
        actionHint: "①「🔄 リロード＆ドローOD(4)」を押し、②「🖐️ パー」を出してください。",
        description: "チャージが3以上あると必殺技（OD）が使えます。これは手札のCTを0にしつつ、追加のボーナス選択権を得ます。"
      },
      {
        type: "bonusChoice",
        bonusPool: BASIC_HANDS,
        unlockOd: true,
        title: "追加ボーナスを受け取る",
        actionHint: "好きなカードを1枚選んで合成しましょう。",
        description: "リロード＆ドローの効果で獲得したボーナス枠です。"
      },
      {
        type: "overdrive",
        startCharge: 3,
        playerCard: "チョキ",
        cpuCard: "パー",
        outcome: "player",
        requiredOd: "break_haste",
        unlockOd: true,
        focusSelector: ".tactical-row",
        title: "【応用4】オーバードライブ：ブレイク＆ヘイスト",
        actionHint: "①「⚡ ブレイク＆ヘイスト(3)」を押し、②「✌️ チョキ」を出してください。",
        description: "自分の行動固定（ロック）を解除し、手札すべてのCTを1減らす立て直し用のODです。"
      },
      {
        type: "overdrive",
        startCharge: 3,
        playerCard: "パー",
        cpuCard: "グー",
        outcome: "player",
        requiredOd: "overkill",
        unlockOd: true,
        focusSelector: ".tactical-row",
        title: "【応用5】オーバードライブ：オーバーキル",
        actionHint: "①「💥 オーバーキル(3)」を押し、②「🖐️ パー」を出してください。",
        description: "相手の防御バリアを貫通し、勝利ダメージを+2する決定打用のODです。"
      },
      {
        type: "secretSet",
        grantCard: "ヒールパー",
        secretCard: "ヒールパー",
        cpuCard: "パー",
        unlockOd: true,
        unlockSecret: true,
        focusSelector: ".tactical-row",
        title: "【応用6】伏せ札をセットする",
        actionHint: "①「📥 伏せ札セットモード」を押し、②手札の「💚 ヒールパー」を選んでください。",
        description: "手札を1枚伏せておけます（セットしたターンはパス扱いとなり、相手がカードを出すとそのカードのダメージを受けます）。"
      },
      {
        type: "secretPlay",
        cpuCard: "グー",
        outcome: "player",
        unlockOd: true,
        unlockSecret: true,
        focusSelector: ".tactical-row",
        title: "【応用7】伏せ札を起動して攻撃！",
        actionHint: "光っている「🚀 伏せ札を起動して出す」を押してください。",
        description: "前のターンに伏せた「ヒールパー（パー系）」が発動し、相手のグーに勝利します！"
      }
    ];
    let tutorialPractice = { active: false, step: 0, snapshots: [] };

    /*
     * 環境変更をデータ(state.env)から画面へ同期します。
     * env-*クラス、環境チップ、変更時のカットインを同じキーで切り替えるため、
     * 環境のゲーム効果と表示テーマが食い違いにくくなります。
     */
    function triggerEnvCutin(envKey, reasonPrefix = "") {
      const banner = document.getElementById("env-cutin-banner");
      const info = ENVIRONMENTS[envKey] || ENVIRONMENTS.normal;
      if (!banner) return;
      banner.classList.remove("show");
      void banner.offsetWidth;
      const prefix = reasonPrefix ? `${reasonPrefix} ` : "";
      banner.textContent = `${prefix}${info.name} — ${info.desc}`;
      banner.classList.add("show");
      if (envCutinTimer) clearTimeout(envCutinTimer);
      envCutinTimer = setTimeout(() => {
        banner.classList.remove("show");
      }, 1600);
    }

    function syncEnvironmentVisuals(forceCutin = false, reasonPrefix = "") {
      const envKey = state.env || "normal";
      const info = ENVIRONMENTS[envKey] || ENVIRONMENTS.normal;
      const screen = document.getElementById("game-screen");
      if (screen) {
        ENV_KEYS.forEach(k => screen.classList.remove(`env-${k}`));
        screen.classList.add(`env-${envKey}`);
      }

      document.querySelectorAll("#env-chips .env-chip").forEach(chip => {
        chip.classList.toggle("active", chip.dataset.envChip === envKey);
      });

      if (lastShownEnv === null) {
        lastShownEnv = envKey;
        if (forceCutin) triggerEnvCutin(envKey, reasonPrefix || "フィールド展開！");
      } else if (lastShownEnv !== envKey || forceCutin) {
        lastShownEnv = envKey;
        triggerEnvCutin(envKey, reasonPrefix || "フィールド変化！");
      }
      return info;
    }

    /*
     * Web Audio APIだけで短い効果音を合成する仕組みです。
     * SFX.play()が効果音名を受け取り、tone/noiseを組み合わせて鳴らします。
     * 音声が無効・未対応の場合は無音で続行し、ゲームルールには影響しません。
     */
    const SFX = {
      enabled: true,
      ctx: null,
      ensure() {
        if (!this.enabled) return null;
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      },
      tone(freq, dur = 0.12, type = "sine", gainVal = 0.14, delay = 0, endFreq = null) {
        const ctx = this.ensure();
        if (!ctx) return;
        const t = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
        gain.gain.setValueAtTime(gainVal, t);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur);
      },
      noise(dur = 0.16, gainVal = 0.16, delay = 0) {
        const ctx = this.ensure();
        if (!ctx) return;
        const t = ctx.currentTime + delay;
        const bufSize = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(900, t);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(gainVal, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(t);
      },
      play(kind) {
        if (!this.enabled) return;
        switch (kind) {
          case "click":
            this.tone(620, 0.055, "triangle", 0.09, 0, 820);
            break;
          case "clash":
            this.tone(240, 0.11, "sawtooth", 0.1, 0, 460);
            this.noise(0.08, 0.08, 0.04);
            break;
          case "hit":
            this.tone(170, 0.16, "square", 0.15, 0, 55);
            this.noise(0.14, 0.16, 0);
            break;
          case "heavyHit":
            this.tone(135, 0.32, "sawtooth", 0.22, 0, 34);
            this.tone(90, 0.36, "triangle", 0.2, 0.02, 28);
            this.noise(0.28, 0.26, 0);
            break;
          case "heal":
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.14, "sine", 0.11, i * 0.055));
            break;
          case "charge":
            this.tone(440, 0.14, "triangle", 0.12, 0, 880);
            break;
          case "fuse":
            [440, 554.37, 659.25, 880, 1174.66].forEach((f, i) => this.tone(f, 0.15, "triangle", 0.13, i * 0.045));
            break;
          case "win":
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.24, "triangle", 0.15, i * 0.09));
            break;
          case "lose":
            [392.0, 349.23, 311.13, 261.63].forEach((f, i) => this.tone(f, 0.26, "sawtooth", 0.11, i * 0.11));
            break;
          case "roundWin":
            this.tone(240, 0.12, "triangle", 0.14, 0, 110);
            this.noise(0.1, 0.13, 0);
            this.tone(587.33, 0.11, "triangle", 0.13, 0.04);
            this.tone(880.0, 0.16, "triangle", 0.14, 0.11);
            break;
          case "roundHeavyWin":
            this.tone(150, 0.26, "sawtooth", 0.2, 0, 42);
            this.noise(0.22, 0.22, 0);
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.16, "triangle", 0.13, 0.04 + i * 0.045));
            break;
          case "roundLose":
            this.tone(155, 0.2, "sawtooth", 0.16, 0, 48);
            this.noise(0.16, 0.18, 0);
            this.tone(311.13, 0.14, "sawtooth", 0.11, 0.05);
            this.tone(220.0, 0.22, "sawtooth", 0.12, 0.14);
            break;
          case "roundHeavyLose":
            this.tone(115, 0.36, "sawtooth", 0.24, 0, 28);
            this.tone(80, 0.38, "square", 0.16, 0.02, 24);
            this.noise(0.3, 0.28, 0);
            this.tone(277.18, 0.16, "sawtooth", 0.12, 0.06);
            this.tone(185.0, 0.28, "sawtooth", 0.13, 0.16);
            break;
          case "roundDraw":
            this.tone(520, 0.08, "square", 0.09, 0, 680);
            this.tone(480, 0.1, "triangle", 0.09, 0.05, 560);
            break;
        }
      }
    };

    function getDualTargetLabel(targets) {
      const list = (targets && targets.length === 2) ? targets : ["rock", "scissors"];
      return `${TYPE_JP[list[0]]}＆${TYPE_JP[list[1]]}`;
    }

    function getMirrorConditionSummary(lastOppType, lastOppPower) {
      const a = lastOppType ? `相手直前[${TYPE_JP[lastOppType]}]` : "相手直前属性";
      const b = lastOppPower >= 2 ? `高パワー(攻${lastOppPower}≥2)` : "攻2↑の相手手";
      return `${a}または${b}`;
    }

    function toggleDualAttribute(attr) {
      if (!ALL_ATTR_KEYS.includes(attr)) return;
      const idx = uiState.dualTargets.indexOf(attr);
      if (idx >= 0) {
        if (uiState.dualTargets.length > 1) {
          uiState.dualTargets.splice(idx, 1);
        } else {
          showToast("最低1属性は選択してください（通常は2属性推奨）。");
          return;
        }
      } else {
        if (uiState.dualTargets.length >= 2) {
          uiState.dualTargets.shift();
        }
        uiState.dualTargets.push(attr);
      }
      if (uiState.dualTargets.length === 1) {
        const fallback = ALL_ATTR_KEYS.find(k => k !== uiState.dualTargets[0]) || "scissors";
        uiState.dualTargets.push(fallback);
      }
      render();
    }

    /* --- 合成／重複進化ヘルパー --- */
    /*
     * カード定義(HAND_DATA)から、対戦中に変化する値を持つカード個体を作ります。
     * nameは固定データへの参照キー、lv/ct/fuseBonusはその個体のレベル・残りCT・合成短縮値です。
     */
    function createCardObj(name, lv = 1, ct = 0, fuseBonus = 0) {
      return { name, lv, ct, fuseBonus };
    }

    /*
     * 同名カードを重ねたときの合成処理です。
     * Lv.3を上限にレベルを上げ、基本CT短縮を記録し、必要なら結果をログへ出します。
     */
    function fuseIntoExistingCard(existingCard, logFn) {
      const prevLv = existingCard.lv;
      if (existingCard.lv < 3) existingCard.lv += 1;
      existingCard.fuseBonus = (existingCard.fuseBonus || 0) + 1;
      existingCard.ct = 0;
      SFX.play("fuse");
      if (existingCard.lv > prevLv && state.pDeck && state.pDeck.includes(existingCard)) {
        showEvolutionCutin(existingCard.name, existingCard.lv);
      }
      const lvText = existingCard.lv > prevLv
        ? (existingCard.lv >= 3 ? "Lv.3【覚醒】に進化" : `Lv.${existingCard.lv}に進化`)
        : `Lv.${existingCard.lv}維持`;
      const msg = `🧬 合成進化！「${existingCard.name}」が${lvText}＆基本CT-1短縮（合成+${existingCard.fuseBonus}）！`;
      if (logFn) logFn(msg, "#34d399");
      return msg;
    }

    function showEvolutionCutin(cardName, level) {
      const overlay = document.getElementById("evolution-cutin");
      const card = document.getElementById("evolution-cutin-card");
      const title = document.getElementById("evolution-cutin-title");
      const name = document.getElementById("evolution-cutin-name");
      if (!overlay || !card || !title || !name) return;
      const awakened = level >= 3;
      const evolvedCard = state.pDeck.find(card => card.name === cardName && card.lv === level);
      evolvedCardVisual = evolvedCard ? { card: evolvedCard, expiresAt: Date.now() + 2200 } : null;
      card.classList.toggle("lv3", awakened);
      title.textContent = awakened ? "✨ Lv.3 覚醒！ ✨" : `🧬 Lv.${level} 合成進化！`;
      name.textContent = `${cardName}${awakened ? " — 覚醒能力が有効になりました" : ""}`;
      overlay.classList.remove("show");
      void overlay.offsetWidth;
      overlay.classList.add("show");
      clearTimeout(evolutionCutinTimer);
      evolutionCutinTimer = setTimeout(() => overlay.classList.remove("show"), 1500);
    }

    function showDamageBreakdown(text) {
      const el = document.getElementById("damage-breakdown");
      if (!el) return;
      clearTimeout(damageBreakdownTimer);
      if (!text) {
        el.style.display = "none";
        el.textContent = "";
        return;
      }
      el.textContent = text;
      el.style.display = "block";
      damageBreakdownTimer = setTimeout(() => { el.style.display = "none"; }, 5200);
    }

    function triggerClashCollision() {
      const display = document.getElementById("clash-display");
      if (!display) return;
      SFX.play("clash");
      display.classList.remove("clash-collision");
      void display.offsetWidth;
      display.classList.add("clash-collision");
      clearTimeout(clashAnimationTimer);
      clashAnimationTimer = setTimeout(() => display.classList.remove("clash-collision"), 300);
    }

    /*
     * カード獲得処理を一か所に集約します。
     * 同名所持なら合成、空き枠があれば追加、満杯なら呼び出し側が交換画面を開けるようfullを返します。
     */
    function addOrFuseCardToDeck(deck, maxHand, name, logFn) {
      const existing = deck.find(c => c.name === name);
      if (existing) {
        return { action: "fused", msg: fuseIntoExistingCard(existing, logFn) };
      }
      if (deck.length >= maxHand) {
        return { action: "full", msg: "" };
      }
      deck.push(createCardObj(name, 1, 0, 0));
      const msg = `★ ${name} を手札に加えた！`;
      if (logFn) logFn(msg, "#fbbf24");
      return { action: "added", msg };
    }

    /* --- 初期ドラフト（5枚から2枚選択） --- */
    /*
     * 初期ドラフト候補を表示します。プレイヤーが選んだカードと完了時コールバックを保持し、
     * 確定処理はconfirmInitialDraftへ分けています。
     */
    function openInitialDraft(deck, maxHand, onComplete) {
      state.isInputLocked = true;
      const candidatePool = Object.keys(HAND_DATA).filter(n => !BASIC_HANDS.includes(n));
      const pickedFive = [...candidatePool].sort(() => 0.5 - Math.random()).slice(0, 5);
      uiState.draftPool = pickedFive;
      uiState.draftSelected = [];
      uiState.draftOnComplete = onComplete;

      renderDraftModal(deck, maxHand);
      document.getElementById("draft-modal").style.display = "flex";
    }

    function renderDraftModal(deck, maxHand) {
      const count = uiState.draftSelected.length;
      document.getElementById("draft-progress-text").textContent = `選択済み: ${count} / 2 枚（手札: ${deck.length}/${maxHand}）`;
      const confirmBtn = document.getElementById("btn-confirm-draft");
      confirmBtn.disabled = count !== 2;

      const box = document.getElementById("draft-choices");
      box.innerHTML = "";
      uiState.draftPool.forEach((name, idx) => {
        const info = HAND_DATA[name];
        const existing = deck.find(c => c.name === name);
        const isSel = uiState.draftSelected.includes(idx);
        const d = document.createElement("div");
        d.className = `card type-${info.type} ${isSel ? "draft-selected" : ""}`;
        d.tabIndex = 0;
        d.setAttribute("role", "button");
        const tagHtml = existing ? `<span class="fuse-badge">合成可</span>` : (info.isNew ? `<span class="new-badge">NEW</span>` : "");
        d.innerHTML = `
          <div>
            <div class="card-title"><span>${info.icon} ${name}</span><span class="badge-group">${tagHtml}</span></div>
            <div class="card-desc">${info.desc}</div>
          </div>
          <div style="font-size:0.7rem;color:${isSel ? "#6ee7b7" : "#94a3b8"};font-weight:bold;">
            ${isSel ? "✅ 選択中" : "クリックで選択"}
          </div>
        `;
        d.addEventListener("click", () => {
          const pos = uiState.draftSelected.indexOf(idx);
          if (pos >= 0) {
            uiState.draftSelected.splice(pos, 1);
          } else if (uiState.draftSelected.length < 2) {
            uiState.draftSelected.push(idx);
          } else {
            showToast("初期ドラフトは2枚まで選べます。");
            return;
          }
          renderDraftModal(deck, maxHand);
        });
        box.appendChild(d);
      });
    }

    // 選択されたドラフトカードをデッキへ反映し、選択完了コールバックを一度だけ呼びます。
    function confirmInitialDraft() {
      if (uiState.draftSelected.length !== 2) return;
      document.getElementById("draft-modal").style.display = "none";
      const chosenNames = uiState.draftSelected.map(i => uiState.draftPool[i]);
      const logs = [];
      chosenNames.forEach(name => {
        const res = addOrFuseCardToDeck(state.pDeck, state.pMaxHand, name, (t, c) => {
          addLog(t, c);
          logs.push({ text: t, color: c });
        });
        if (res.action === "full") {
          const replaceIdx = state.pDeck.findIndex(c => BASIC_HANDS.includes(c.name));
          const targetIdx = replaceIdx >= 0 ? replaceIdx : 0;
          const oldName = state.pDeck[targetIdx].name;
          state.pDeck[targetIdx] = createCardObj(name, 1, 0, 0);
          const m = `🃏 ドラフトで「${oldName}」を入れ替え「${name}」を獲得！`;
          addLog(m, "#6ee7b7");
          logs.push({ text: m, color: "#6ee7b7" });
        }
      });

      const cb = uiState.draftOnComplete;
      uiState.draftOnComplete = null;
      uiState.draftPool = [];
      uiState.draftSelected = [];
      render();
      if (typeof cb === "function") cb(logs);
    }

    /*
     * バトル結果を画面効果へ変換する関数群です。
     * HPやチャージの実値はここでは計算せず、確定済みの結果をフラッシュ・揺れ・音・数値表示にします。
     */
    function spawnFloatingNumber(anchorId, text, kind = "dmg", offsetX = 0, offsetY = 0) {
      const anchor = document.getElementById(anchorId);
      if (!anchor) return;
      const el = document.createElement("div");
      el.className = `floating-num ${kind}`;
      el.textContent = text;
      el.style.left = `${offsetX}px`;
      el.style.top = `${offsetY}px`;
      anchor.appendChild(el);
      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 980);
    }

    function triggerScreenFlash(flashClass) {
      const flash = document.getElementById("screen-flash");
      if (!flash) return;
      flash.className = "";
      void flash.offsetWidth;
      if (flashClass) flash.classList.add(flashClass);
    }

    function triggerScreenShake(shakeClass) {
      const target = document.getElementById("game-screen");
      if (!target) return;
      target.classList.remove("shake-light", "shake-heavy", "shake-slam");
      void target.offsetWidth;
      if (shakeClass) {
        target.classList.add(shakeClass);
        setTimeout(() => {
          target.classList.remove(shakeClass);
        }, 500);
      }
    }

    function triggerClashCardPop(popClass) {
      const pClash = document.getElementById("player-clash");
      const cClash = document.getElementById("cpu-clash");
      [pClash, cClash].forEach(el => {
        if (!el) return;
        el.classList.remove("clash-pop-win", "clash-pop-lose", "clash-pop-heavy");
        void el.offsetWidth;
        if (popClass) el.classList.add(popClass);
      });
    }

    function triggerCrashImpact(opts) {
      const {
        outcome = "none",
        pDmgTaken = 0,
        cDmgTaken = 0,
        pHeal = 0,
        cHeal = 0,
        chargeDelta = 0,
        chargeReset = false,
        usedOd = "none",
        isHighImpactCard = false,
        damageBreakdown = ""
      } = opts || {};

      triggerClashCollision();
      showDamageBreakdown(damageBreakdown);
      const maxDmg = Math.max(pDmgTaken, cDmgTaken);
      const isHeavy = maxDmg >= 3 || chargeReset || usedOd === "overkill" || isHighImpactCard;
      const hitstopMs = isHeavy ? 130 : (outcome !== "none" ? 65 : 0);

      const gameScreen = document.getElementById("game-screen");
      if (!reducedEffects && hitstopMs > 0 && gameScreen) {
        gameScreen.classList.add("hitstop-freeze");
        if (uiState.hitstopTimer) clearTimeout(uiState.hitstopTimer);
        uiState.hitstopTimer = setTimeout(() => {
          gameScreen.classList.remove("hitstop-freeze");
        }, hitstopMs);
      }

      const runImpact = () => {
        if (outcome === "pWin") {
          SFX.play(isHeavy ? "roundHeavyWin" : "roundWin");
        } else if (outcome === "cWin") {
          SFX.play(isHeavy ? "roundHeavyLose" : "roundLose");
        } else if (outcome === "draw") {
          SFX.play("roundDraw");
        } else if (pDmgTaken > 0 || cDmgTaken > 0) {
          SFX.play(isHeavy ? "heavyHit" : "hit");
        }
        if (pHeal > 0 || cHeal > 0) SFX.play("heal");
        if (chargeDelta > 0) SFX.play("charge");

        if (isHeavy) {
          triggerScreenFlash("flash-heavy");
          triggerScreenShake(maxDmg >= 4 ? "shake-slam" : "shake-heavy");
          triggerClashCardPop("clash-pop-heavy");
        } else if (outcome === "pWin") {
          triggerScreenFlash("flash-win");
          triggerScreenShake(cDmgTaken >= 2 ? "shake-light" : "");
          triggerClashCardPop("clash-pop-win");
        } else if (outcome === "cWin") {
          triggerScreenFlash("flash-lose");
          triggerScreenShake(pDmgTaken >= 2 ? "shake-light" : "");
          triggerClashCardPop("clash-pop-lose");
        } else if (outcome === "draw") {
          triggerScreenFlash("flash-draw");
          triggerClashCardPop("");
        }

        if (cDmgTaken > 0) {
          spawnFloatingNumber("cpu-hp-popup-anchor", `-${cDmgTaken}`, cDmgTaken >= 3 || isHeavy ? "dmg-heavy" : "dmg", -24, -6);
          spawnFloatingNumber("arena-popup-anchor", cDmgTaken >= 3 ? `💥 -${cDmgTaken}！` : `-${cDmgTaken}`, cDmgTaken >= 3 || isHeavy ? "dmg-heavy" : "dmg", 70, 18);
        }
        if (pDmgTaken > 0) {
          spawnFloatingNumber("player-hp-popup-anchor", `-${pDmgTaken}`, pDmgTaken >= 3 || isHeavy ? "dmg-heavy" : "dmg", -24, -6);
          spawnFloatingNumber("arena-popup-anchor", pDmgTaken >= 3 ? `💥 -${pDmgTaken}！` : `-${pDmgTaken}`, pDmgTaken >= 3 || isHeavy ? "dmg-heavy" : "dmg", -70, 18);
        }
        if (pHeal > 0) {
          spawnFloatingNumber("player-hp-popup-anchor", `+${pHeal} HP`, "heal", -68, -6);
        }
        if (cHeal > 0) {
          spawnFloatingNumber("cpu-hp-popup-anchor", `+${cHeal} HP`, "heal", -68, -6);
        }
        if (chargeDelta > 0) {
          spawnFloatingNumber("charge-popup-anchor", `⚡+${chargeDelta}`, "charge", -30, 12);
        } else if (chargeReset) {
          spawnFloatingNumber("arena-popup-anchor", "⚡解放！", "status", 0, 2);
        }
      };

      if (hitstopMs > 0) {
        setTimeout(runImpact, Math.max(190, Math.min(55, Math.floor(hitstopMs * 0.45))));
      } else {
        setTimeout(runImpact, 190);
      }
    }

    /*
     * 手札カードに「今の状態で発生する条件効果」を短いバッジとして表示します。
     * カードデータの固定説明だけでは分かりにくいHP条件・環境コンボ・OD補正などを、
     * 状態と選択中の戦術から評価します。ここで作るバッジは表示専用です。
     */
    function getCardDynamicBadges(card, isPlayable) {
      if (!state || !state.pDeck) return [];
      const info = HAND_DATA[card.name];
      if (!info) return [];
      const badges = [];
      const env = state.env || "normal";
      const pHp = state.pHp;
      const cHp = state.cHp;
      const pCharKey = state.pCharKey;
      const selectedOd = uiState.selectedOd || "none";

      if (card.fuseBonus > 0) {
        badges.push({ text: `🧬合成CT-${card.fuseBonus}`, cls: "cond-combo" });
      }

      if (card.name === "トライデントロック") {
        badges.push({ text: `🔱攻${getHandPower(card)}・チョキ＆パー${card.lv >= 3 ? "＆特殊" : ""}有利`, cls: "cond-combo" });
        badges.push({ text: "⚠️グー・攻3↑注意", cls: "cond-lock" });
      } else if (card.name === "デュアルブレイカー") {
        badges.push({ text: `🎯指定:${getDualTargetLabel(uiState.dualTargets)}`, cls: "cond-break" });
      } else if (card.name === "シザースエッジ") {
        badges.push({ text: `🗡️パー${card.lv >= 2 ? "＆特殊" : ""}メタ`, cls: "cond-combo" });
        badges.push({ text: "⚠️グー・攻3↑注意", cls: "cond-lock" });
      } else if (card.name === "バブルリバース") {
        if (card.lv >= 2 && state.pLastLost) {
          badges.push({ text: "🫧直前敗北！グー＆チョキ勝", cls: "cond-atk" });
        } else {
          badges.push({ text: "🫧通常時(通常のパー)", cls: "cond-seal" });
        }
      } else if (card.name === "ミラーウォール") {
        badges.push({ text: `🪞${getMirrorConditionSummary(state.cLastType, state.cLastPower)}`, cls: "cond-break" });
      } else if (card.name === "アイギスガード") {
        const power = getHandPower(card);
        const winDamage = card.lv >= 3 ? 3 : 2;
        badges.push({ text: `🛡️攻${power}・チョキ＆攻${power - 1}↓制圧・勝利${winDamage}ダメ`, cls: "cond-atk" });
        if (card.lv >= 2) badges.push({ text: "🛡️被ダメ1軽減", cls: "cond-atk" });
        badges.push({ text: `⚠️攻${power + 1}↑注意`, cls: "cond-lock" });
      }

      if (info.stageEnv) {
        const sLabel = info.stageEnv === "random_other" ? "別環境へ" : `${ENVIRONMENTS[info.stageEnv]?.name || info.stageEnv}へ`;
        badges.push({ text: info.stageOnWin ? `🌍勝時${sLabel}` : `🌍${sLabel}`, cls: "cond-ct" });
      }

      if (env === "seal" && info.type === "special") {
        badges.push({ text: "⚖️特殊無効", cls: "cond-seal" });
      }

      if (env === "heat" && info.type === "paper") {
        badges.push({ text: "♨️水蒸気爆発(双方1)", cls: "cond-combo" });
      } else if (env === "haste" && info.type === "special") {
        badges.push({ text: "⚡コンボ:チャージ+1", cls: "cond-combo" });
      } else if (env === "fog" && info.type === "scissors") {
        badges.push({ text: "🌫️奇襲ダメ+1", cls: "cond-combo" });
      } else if (env === "seal" && info.type === "rock") {
        badges.push({ text: "⚖️コンボ:ダメ+1", cls: "cond-combo" });
      } else if (env === "normal" && info.type === "special") {
        badges.push({ text: "☀️最高CT-1", cls: "cond-combo" });
      }

      if (pCharKey === "berserker" && pHp <= 2 && info.type !== "special") {
        badges.push({ text: "🔥HP2↓攻+1", cls: "cond-atk" });
      }

      if (card.name === "アサシンチョキ") {
        if (card.lv >= 2 && cHp >= pHp) {
          const bonus = card.lv >= 3 ? "+3" : "+2";
          badges.push({ text: `🗡️相手HP条件 ${bonus}`, cls: "cond-atk" });
        } else if (card.lv < 2 && cHp > pHp) {
          badges.push({ text: "🗡️相手HP高 +1", cls: "cond-atk" });
        }
      }

      if (env === "heat") {
        if (card.name === "マグマパンチ") {
          badges.push({ text: "☀️🔥灼熱+2", cls: "cond-env" });
        } else if (info.type === "rock") {
          badges.push({ text: "☀️🔥灼熱+1", cls: "cond-env" });
        }
      }

      if (env === "haste" && card.ct > 0) {
        badges.push({ text: "⚡次T CT-2", cls: "cond-ct" });
      }

      if (state.cLock) {
        if (card.name === "ブレイクパー") {
          const bDmg = card.lv >= 3 ? "+4" : (card.lv >= 2 ? "+3" : "+1");
          badges.push({ text: `🔓固定無視(${bDmg})`, cls: "cond-break" });
        } else if (card.name === "アンカー") {
          badges.push({ text: "🔓固定＆特殊無効", cls: "cond-break" });
        } else {
          badges.push({ text: `🔒相手${TYPE_JP[state.cLock]}固定`, cls: "cond-lock" });
        }
      } else if (card.name === "ブレイクパー" || card.name === "アンカー") {
        badges.push({ text: "🔓固定無視", cls: "cond-break" });
      }

      if (selectedOd === "overkill" && isPlayable && info.damage > 0) {
        badges.push({ text: "💥OD +2", cls: "cond-od" });
      } else if (selectedOd === "break_haste" && isPlayable && card.ct > 0) {
        badges.push({ text: "⚡OD CT-1", cls: "cond-od" });
      }

      return badges.slice(0, 4);
    }

    function renderCardBadgesHtml(card, isPlayable) {
      const list = getCardDynamicBadges(card, isPlayable);
      if (!list.length) return "";
      const items = list.map(b => `<span class="cond-badge ${b.cls}">${b.text}</span>`).join("");
      return `<div class="cond-badges">${items}</div>`;
    }

    function applyJammingLock(state, defenderSide, level, pushLog) {
      const defenderHand = state?.[defenderSide]?.hand || [];
      const ctIncrease = level >= 3 ? 2 : 1;
      const affectAll = level >= 2; // Lv.2以上でCT1以上の全体に適用する想定

      // CT1以上のカードを抽出
      const targets = defenderHand.filter((card) => (card?.ct ?? card?.cooldown ?? 0) >= 1);

      if (targets.length === 0) {
        pushLog?.("ジャミングロック：CT1以上の対象カードがなく、効果は不発でした。");
        return;
      }

      const appliedTargets = affectAll ? targets : [targets[0]];

      for (const card of appliedTargets) {
        if (typeof card.ct === "number") {
          card.ct += ctIncrease;
        } else if (typeof card.cooldown === "number") {
          card.cooldown += ctIncrease;
        }
      }

      const names = appliedTargets
        .map((c) => HAND_DATA[c?.name]?.name || c?.name || "カード")
        .join("、");

      pushLog?.(
        `ジャミングロック（Lv.${level}）：${names} のクールタイムを +${ctIncrease} しました！`
      );
    }

    function executeHandesEyeEffect(state, attackerSide, defenderSide, level, pushLog) {
      const defenderDeck = state?.[`${defenderSide}Deck`];
      const pool = Array.isArray(defenderDeck) ? defenderDeck : [];
      const revealKey = attackerSide === "p" ? "pRevealTurns" : "cRevealTurns";
      if (state && revealKey in state) {
        // 次の行動を選ぶ間、看破した手札を画面に表示します。
        state[revealKey] = Math.max(state[revealKey] || 0, 2);
      }

      const cardNameOf = card => typeof card === "string"
        ? card
        : card?.name || card?.id || "カード";
      const revealedCards = pool.map(card => {
        const cardName = cardNameOf(card);
        const info = HAND_DATA[cardName];
        const levelLabel = card && typeof card === "object" && Number.isFinite(card.lv)
          ? ` Lv.${card.lv}`
          : "";
        return `${info?.name || cardName}${levelLabel}`;
      });

      if (revealedCards.length > 0) {
        pushLog?.(`ハンデスアイ（Lv.${level}）：相手の手札を看破！ ${revealedCards.join("、")}`);
      }

      if (pool.length <= 1) {
        pushLog?.("ハンデスアイ：相手の手札が1枚以下のため、削除できませんでした。");
        return;
      }

      const targetIndex = Math.floor(Math.random() * pool.length);
      const [removedCard] = pool.splice(targetIndex, 1);
      const cardName = cardNameOf(removedCard);

      const info = HAND_DATA[cardName];
      pushLog?.(`ハンデスアイ（Lv.${level}）発動！相手の「${info?.name || cardName}」を手札から除外しました。`);
    }


    /*
     * ===== PeerJS P2P管理 =====
     * p2pは通信接続・役割・双方の選択待ちなど、通信進行専用の状態です。
     * state内のp/cは画面上の自分/相手を示します。一方、ホスト解決時のhost/guestは
     * 接続上の役割を示すため、ゲスト画面ではメッセージ受信時に自分/相手の向きへ並べ替えます。
     * 対戦の開始設定とターン結果はホストが確定して送信し、ゲストは受信した値を画面状態へ反映します。
     */
    const PEER_PREFIX = "SJNKN27-";
    const p2p = {
      active: false,
      role: null,
      roomCode: null,
      rejoinRoom: null,
      pendingBonusSlots: { host: 0, guest: 0 },
      hostBonusDone: false,
      guestBonusDone: false,
      peer: null,
      conn: null,
      playerName: "",
      oppName: "対戦相手",
      guestCharKey: "guardian",
      guestCustomHandSelection: null,
      myMove: null,
      oppMove: null,
      resolving: false,
      rematchRequested: false,
      oppRematchRequested: false,
      pendingRematchSettings: null,
      draftLocalDone: false,
      draftRemoteDone: false,
      lastChatSentAt: 0
    };
    let p2pTurnTimerInterval = null;
    let p2pTurnDeadline = 0;
    let p2pTurnTimerTurn = null;

    function showToast(msg) {
      const el = document.getElementById("toast-msg");
      el.textContent = msg;
      el.style.display = "block";
      clearTimeout(el._timer);
      el._timer = setTimeout(() => { el.style.display = "none"; }, 2600);
    }

    function generateDefaultName() {
      const adjs = ["疾風の", "不屈の", "閃光の", "逆転の", "策略の", "伝説の", "鋼鉄の", "幻影の"];
      const nouns = ["ジャンケナー", "チャレンジャー", "マスター", "ストラテジスト", "ファイター", "プレイヤー"];
      return adjs[Math.floor(Math.random() * adjs.length)] + nouns[Math.floor(Math.random() * nouns.length)];
    }

    function generateRoomCode() {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let code = "";
      for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
      return code;
    }

    function sanitizeName(raw) {
      const t = (raw || "").trim().slice(0, 12);
      return t || generateDefaultName();
    }

    function setP2pStatus(text, cls = "") {
      const el = document.getElementById("p2p-conn-status");
      if (!el) return;
      el.textContent = text;
      el.className = "status-pill" + (cls ? " " + cls : "");
    }

    function setP2pBanner(text) {
      const el = document.getElementById("p2p-status-banner");
      if (!el) return;
      if (!text) el.style.display = "none";
      else { el.textContent = text; el.style.display = "block"; }
    }

    function updateP2pRejoinPanel() {
      const panel = document.getElementById("p2p-rejoin-panel");
      const description = document.getElementById("p2p-rejoin-description");
      if (!panel || !description) return;
      if (!p2p.rejoinRoom) {
        panel.style.display = "none";
        return;
      }
      const roleLabel = p2p.rejoinRoom.role === "host" ? "ホスト" : "ゲスト";
      description.textContent = `前回のルーム ${p2p.rejoinRoom.roomCode}（${roleLabel}）へ再参加できます。`;
      panel.style.display = "flex";
    }

    function updateP2pRulesSummary() {
      const button = document.getElementById("btn-p2p-rules");
      const summary = document.getElementById("p2p-rules-summary");
      if (!button || !summary) return;
      if (!state || state.difficulty !== "p2p") {
        button.style.display = "none";
        return;
      }

      button.style.display = "inline-block";
      const hostChar = p2p.role === "guest" ? state.cCharKey : state.pCharKey;
      const guestChar = p2p.role === "guest" ? state.pCharKey : state.cCharKey;
      const hostHp = p2p.role === "guest" ? state.cMaxHp : state.pMaxHp;
      const guestHp = p2p.role === "guest" ? state.pMaxHp : state.cMaxHp;
      const envText = state.envMode === "random"
        ? `ランダム（現在 ${ENVIRONMENTS[state.env]?.name || state.env}）`
        : (ENVIRONMENTS[state.env]?.name || state.env);
      const fieldRuleText = getFieldRuleText(state.fieldRules, state.bannedType);
      const handText = state.initialHandMode === "random" ? "ランダム手札" : "キャラクター固有";
      const draftText = state.draftMode === "on" ? "ON" : "OFF";
      const turnText = state.maxTurns > 0
        ? `現在 ${state.turn}/${state.maxTurns} ターン（残り ${Math.max(0, state.maxTurns - state.turn + 1)} ターン）`
        : `現在 ${state.turn} ターン（最大ターンなし）`;
      let timerText = "手番制限なし";
      if (state.turnTimeLimit > 0) {
        const remaining = p2pTurnDeadline > 0
          ? Math.max(0, Math.ceil((p2pTurnDeadline - Date.now()) / 1000))
          : null;
        timerText = `各手番 ${state.turnTimeLimit} 秒（残り ${remaining === null ? "準備中" : `${remaining} 秒`}）`;
      }
      summary.textContent = [
        `設定者: ホスト（${CHARACTERS[hostChar]?.name || hostChar}）`,
        `ゲスト: ${CHARACTERS[guestChar]?.name || guestChar}`,
        `基本フィールド環境: ${envText}`,
        `追加フィールド効果: ${fieldRuleText}`,
        `初期HP: ホスト ${hostHp} / ゲスト ${guestHp}`,
        `初期手札: ${handText} / 初期ドラフト: ${draftText}`,
        `最大ターン: ${state.maxTurns > 0 ? `${state.maxTurns} ターン` : "無制限"}`,
        `進行状況: ${turnText}`,
        `持ち時間: ${timerText}`
      ].join("\n");
    }

    function updateChatUiAvailability() {
      const connected = Boolean(p2p.conn && p2p.conn.open);
      const input = document.getElementById("p2p-chat-input");
      const sendBtn = document.getElementById("btn-send-chat");
      const stateLabel = document.getElementById("chat-state-label");
      const quickBtns = document.querySelectorAll(".quick-chat-btn");

      if (input) input.disabled = !connected;
      if (sendBtn) sendBtn.disabled = !connected;
      quickBtns.forEach(b => { b.disabled = !connected; });
      if (stateLabel) {
        stateLabel.textContent = connected ? `● ${p2p.oppName} と接続中` : "P2P接続時に利用可能";
        stateLabel.style.color = connected ? "#34d399" : "#64748b";
      }
    }

    function appendChatMessage(senderName, text, isSelf) {
      const box = document.getElementById("p2p-chat-log");
      if (!box) return;
      const line = document.createElement("div");
      line.className = "chat-line" + (isSelf ? "" : " opp");

      const senderSpan = document.createElement("span");
      senderSpan.className = "chat-sender";
      senderSpan.textContent = isSelf ? `あなた (${senderName})` : senderName;

      const bodySpan = document.createElement("span");
      bodySpan.textContent = text;

      line.appendChild(senderSpan);
      line.appendChild(bodySpan);
      box.appendChild(line);
      box.scrollTop = box.scrollHeight;
    }

    function sendChatText(rawText) {
      const text = (rawText || "").trim().slice(0, 100);
      if (!text) return;
      if (!p2p.conn || !p2p.conn.open) {
        showToast("P2P接続中のみチャットを送信できます。");
        return;
      }
      const now = Date.now();
      if (now - p2p.lastChatSentAt < 350) return;
      p2p.lastChatSentAt = now;

      const sender = p2p.playerName || "プレイヤー";
      sendP2p({ type: "chat", sender, text });
      appendChatMessage(sender, text, true);
    }

    function sendP2p(payload) {
      if (p2p.conn && p2p.conn.open) {
        p2p.conn.send(payload);
      }
    }

    /*
     * オンライン対戦の制限時間設定を数値にします。
     * custom入力はブラウザーの制約検証と整数判定の両方を通し、不正ならnullを返して開始を止めます。
     */
    function getP2pTurnLimit() {
      const selected = document.querySelector("#p2p-turn-limit-options .opt-btn.active");
      if (!selected) return config.p2pTurnLimit;
      if (selected.dataset.turnLimit === "custom") {
        const input = document.getElementById("p2p-turn-limit-custom");
        if (!input.checkValidity() || !Number.isInteger(input.valueAsNumber)) {
          input.reportValidity();
          showToast("制限時間は1〜600秒の整数で入力してください。");
          return null;
        }
        return input.valueAsNumber;
      }
      return Number(selected.dataset.turnLimit);
    }

    /*
     * 接続1本分のイベントを登録します。古い接続の遅延イベントが現在の接続を壊さないよう、
     * 各イベントの冒頭で「まだ現行の接続か」を照合してから処理します。
     */
    function attachConnection(conn) {
      p2p.conn = conn;
      conn.on("open", () => {
        if (p2p.conn !== conn) return;
        setP2pStatus("● P2P接続完了", "ready");
        updateChatUiAvailability();
        if (p2p.role === "guest") {
          sendP2p({
            type: "hello",
            name: p2p.playerName,
            charKey: config.char,
            customHand: getCustomHandSelectionNames()
          });
        }
      });
      conn.on("data", (msg) => {
        if (p2p.conn !== conn) return;
        handleP2pMessage(msg);
      });
      conn.on("close", () => {
        if (p2p.conn !== conn) return;
        updateChatUiAvailability();
        if (p2p.active || document.getElementById("room-wait-box").style.display === "block") {
          handlePeerDisconnected();
        }
      });
      conn.on("error", (err) => {
        if (p2p.conn !== conn) return;
        console.error("PeerJS conn error:", err);
        showToast("通信エラーが発生しました。");
      });
    }

    function createPeerRoom(roomCodeOverride = null) {
      if (getP2pTurnLimit() === null) return;
      if (typeof Peer === "undefined") {
        showToast("PeerJSの読み込みに失敗しました。ネット接続をご確認ください。");
        if (typeof roomCodeOverride === "string") {
          showReconnectFailure("PeerJSを利用できません。ネット接続を確認してから再試行してください。");
        }
        return;
      }
      cleanupPeerOnly();
      const code = typeof roomCodeOverride === "string" && roomCodeOverride
        ? roomCodeOverride
        : generateRoomCode();
      p2p.role = "host";
      p2p.roomCode = code;
      p2p.playerName = sanitizeName(document.getElementById("p2p-player-name").value);
      document.getElementById("p2p-player-name").value = p2p.playerName;

      const btn = document.getElementById("btn-create-room");
      btn.disabled = true;
      setP2pStatus("ルーム作成中...");

      const peer = new Peer(PEER_PREFIX + code);
      p2p.peer = peer;

      peer.on("open", () => {
        if (p2p.peer !== peer) return;
        btn.disabled = false;
        setP2pStatus("相手待ち", "ready");
        document.getElementById("p2p-lobby-actions").style.display = "none";
        document.getElementById("room-wait-box").style.display = "block";
        document.getElementById("display-room-code").textContent = code;
        document.getElementById("wait-status-text").textContent = "⏳ 対戦相手の入室を待っています...";
      });

      peer.on("connection", (conn) => {
        if (p2p.peer !== peer) {
          conn.close();
          return;
        }
        if (p2p.conn && p2p.conn.open) {
          conn.close();
          return;
        }
        document.getElementById("wait-status-text").textContent = "⚡ 相手が接続しました！対戦を準備中...";
        attachConnection(conn);
      });

      peer.on("error", (err) => {
        if (p2p.peer !== peer) return;
        btn.disabled = false;
        console.error("Host Peer error:", err);
        setP2pStatus("接続エラー", "error");
        showToast("ルーム作成に失敗しました。再度お試しください。");
        if (typeof roomCodeOverride === "string") {
          showReconnectFailure(`ルーム ${code} を再作成できませんでした。少し待ってから再試行してください。`);
        }
      });
      peer.on("disconnected", () => {
        if (p2p.peer !== peer) return;
        setP2pStatus("シグナリング再接続が必要です", "error");
      });
    }

    function joinPeerRoom() {
      if (typeof Peer === "undefined") {
        showToast("PeerJSの読み込みに失敗しました。ネット接続をご確認ください。");
        return;
      }
      const raw = (document.getElementById("input-room-id").value || "").trim().toUpperCase();
      if (!/^[A-Z2-9]{6}$/.test(raw)) {
        showToast("6桁のルームIDを入力してください。");
        return;
      }
      cleanupPeerOnly();
      p2p.role = "guest";
      p2p.roomCode = raw;
      p2p.playerName = sanitizeName(document.getElementById("p2p-player-name").value);
      document.getElementById("p2p-player-name").value = p2p.playerName;

      const btn = document.getElementById("btn-join-room");
      btn.disabled = true;
      setP2pStatus("ルームに接続中...");

      const peer = new Peer();
      p2p.peer = peer;

      peer.on("open", () => {
        if (p2p.peer !== peer) return;
        const conn = peer.connect(PEER_PREFIX + raw, { reliable: true });
        attachConnection(conn);
        setTimeout(() => {
          if (p2p.conn === conn && !conn.open) {
            btn.disabled = false;
            setP2pStatus("接続失敗", "error");
            showToast("ルームが見つからないか接続できませんでした。");
          }
        }, 6000);
      });

      peer.on("error", (err) => {
        if (p2p.peer !== peer) return;
        btn.disabled = false;
        console.error("Guest Peer error:", err);
        setP2pStatus("接続エラー", "error");
        showToast("ルームへの参加に失敗しました。");
      });
    }

    // 8. オンライン再接続時の状態スナップショット保存＆復元
    function captureReconnectSnapshot() {
      if (!state || !state.pDeck) return null;
      return {
        state: JSON.parse(JSON.stringify(state)),
        oppName: p2p.oppName,
        playerName: p2p.playerName,
        battleLogHtml: document.getElementById("battle-log")?.innerHTML || "",
        playerClashText: document.getElementById("player-clash")?.textContent || "",
        cpuClashText: document.getElementById("cpu-clash")?.textContent || ""
      };
    }

    function restoreReconnectSnapshot(snapshot) {
      if (!snapshot || !snapshot.state) return false;
      state = JSON.parse(JSON.stringify(snapshot.state));
      state.isInputLocked = false;
      p2p.active = true;
      p2p.myMove = null;
      p2p.oppMove = null;
      p2p.resolving = false;
      if (snapshot.oppName) p2p.oppName = snapshot.oppName;
      if (snapshot.playerName) p2p.playerName = snapshot.playerName;
      document.getElementById("player-char-tag").textContent = CHARACTERS[state.pCharKey]?.name || "";
      document.getElementById("cpu-char-tag").textContent = CHARACTERS[state.cCharKey]?.name || "";
      enterBattleUi(p2p.playerName, p2p.oppName, p2p.roomCode);
      if (snapshot.battleLogHtml) {
        document.getElementById("battle-log").innerHTML = snapshot.battleLogHtml;
      }
      if (snapshot.playerClashText) document.getElementById("player-clash").textContent = snapshot.playerClashText;
      if (snapshot.cpuClashText) document.getElementById("cpu-clash").textContent = snapshot.cpuClashText;
      addLog("🔌 再接続に成功し、切断前の対戦状態を復元しました！", "#34d399");
      render();
      syncEnvironmentVisuals(true, "状態復元！");
      syncP2pTurnTimer(true);
      return true;
    }

    /*
     * ホストが対戦設定を確定し、初期デッキを含む開始情報を両者へ適用します。
     * キャラクター・HP・環境などのランダム設定はここで一度だけ具体値にし、
     * 同じpayloadを送信とホスト自身の初期化に使うことで両画面の初期条件をそろえます。
     */
    function hostSendMatchStart() {
      const turnTimeLimit = getP2pTurnLimit();
      if (turnTimeLimit === null) return;
      const useCustomHand = config.initialHandMode === "select";
      const hostCustomDeck = useCustomHand ? createCustomHandDeck() : null;
      const guestCustomDeck = useCustomHand
        ? createCustomHandDeck(p2p.guestCustomHandSelection)
        : null;
      if (useCustomHand && !hostCustomDeck) {
        showToast("P2P対戦で使う事前手札を先に編成してください。");
        return;
      }
      if (useCustomHand && !guestCustomDeck) {
        sendP2p({ type: "handSelectionRequired" });
        showToast("相手が事前手札を編成していないため、対戦を開始できません。");
        return;
      }
      const charKeys = Object.keys(CHARACTERS);
      const hCharKey = resolveRandomSetting(config.char, charKeys);
      const gCharKey = resolveRandomSetting(p2p.guestCharKey || "guardian", charKeys);
      const hChar = CHARACTERS[hCharKey];
      const gChar = CHARACTERS[gCharKey];
      const env = resolveRandomSetting(config.envMode, ENV_KEYS);
      const fieldRules = resolveFieldRules(config.fieldRules);
      const maxHp = resolveRandomSetting(config.maxHp, [3, 5, 8, 10]);
      const maxTurns = resolveRandomSetting(config.maxTurns, [0, 10, 15, 20]);
      const draftMode = resolveRandomSetting(config.draftMode, ["off", "on"]);

      const initPayload = {
        type: "matchStart",
        roomCode: p2p.roomCode,
        envMode: config.envMode,
        env,
        fieldRules,
        battleMode: fieldRules.length === 1 ? fieldRules[0] : "normal",
        bannedType: fieldRules.includes("rotating_ban") ? chooseBannedType() : null,
        maxTurns,
        turnTimeLimit,
        draftMode,
        initialHandMode: config.initialHandMode,
        host: {
          name: p2p.playerName,
          charKey: hCharKey,
          hp: maxHp + hChar.hpMod,
          maxHp: maxHp + hChar.hpMod,
          maxHand: hChar.maxHand,
          deck: useCustomHand ? hostCustomDeck : initialDeck(hCharKey, config.initialHandMode)
        },
        guest: {
          name: p2p.oppName,
          charKey: gCharKey,
          hp: maxHp + gChar.hpMod,
          maxHp: maxHp + gChar.hpMod,
          maxHand: gChar.maxHand,
          deck: useCustomHand ? guestCustomDeck : initialDeck(gCharKey, config.initialHandMode)
        }
      };
      sendP2p(initPayload);
      applyMatchStartAsHost(initPayload);
    }

    function fillRematchSelect(id, entries, selectedValue) {
      const select = document.getElementById(id);
      select.innerHTML = "";
      entries.forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        select.appendChild(option);
      });
      select.value = String(selectedValue);
    }

    function populateRematchFieldRuleOptions(selectedValue) {
      const container = document.getElementById("rematch-field-rule-options");
      container.innerHTML = "";
      const selectedRules = normalizeFieldRules(selectedValue);
      const isRandom = selectedValue === "random";
      const options = [["random", "🎲 ランダムに抽選"], ...FIELD_RULE_KEYS.map(key => [key, `${FIELD_RULES[key].name} — ${FIELD_RULES[key].rule}`])];
      options.forEach(([key, label]) => {
        const optionLabel = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.dataset.fieldRule = key;
        input.checked = key === "random" ? isRandom : !isRandom && selectedRules.includes(key);
        optionLabel.append(input, document.createTextNode(label));
        container.appendChild(optionLabel);
      });
    }

    function populateRematchSelectors() {
      const characterOptions = [["random", "🎲 ランダム"], ...Object.entries(CHARACTERS)
        .map(([key, character]) => [key, character.name])];
      const envOptions = [["random", "🎲 ランダム変化"], ...ENV_KEYS
        .map(key => [key, ENVIRONMENTS[key].name])];
      fillRematchSelect("rematch-host-char", characterOptions, config.char);
      fillRematchSelect("rematch-guest-char", characterOptions, config.char);
      fillRematchSelect("rematch-env", envOptions, config.envMode);
      populateRematchFieldRuleOptions(config.fieldRules);
      fillRematchSelect("rematch-hp", [["random", "🎲 ランダム"], ["3", "3 (短期)"], ["5", "5 (標準)"], ["8", "8 (長期)"], ["10", "10 (持久)"]], config.maxHp);
      fillRematchSelect("rematch-turns", [["random", "🎲 ランダム"], ["0", "無制限"], ["10", "10ターン"], ["15", "15ターン"], ["20", "20ターン"]], config.maxTurns);
      fillRematchSelect("rematch-hand", [["normal", "キャラクター固有"], ["random", "🎲 ランダム手札"]], config.initialHandMode);
      fillRematchSelect("rematch-draft", [["random", "🎲 ランダム"], ["off", "OFF"], ["on", "ON"]], config.draftMode);
    }

    // 2. 初期手札生成（通常 / ランダム / 選択対応＆クロノマンサー・アルケミスト補正）
    function initialDeck(charKey, handMode = "normal", selectedCards = null) {
      let deck = [];
      if (handMode === "select" && Array.isArray(selectedCards) && selectedCards.length > 0) {
        deck = selectedCards.slice(0, 3).map(name => createCardObj(name, 1, 0, 0));
      } else if (handMode === "random") {
        const deckSize = charKey === "alchemist" ? 4 : 3;
        const shuffled = [...CARD_POOL];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        deck = shuffled.slice(0, deckSize).map(name => createCardObj(name, 1, 0, 0));
      } else {
        deck = [
          createCardObj(charKey === "chronomancer" ? "クロックグー" : "グー", 1, 0, 0),
          createCardObj("チョキ", 1, 0, 0),
          createCardObj("パー", 1, 0, 0)
        ];
        if (charKey === "alchemist") {
          const n = SPECIAL_POOL[Math.floor(Math.random() * SPECIAL_POOL.length)];
          deck.push(createCardObj(n, 1, 0, 0));
        }
      }
      // ランダム・選択手札時のクロノマンサー／アルケミスト固有干渉
      if (handMode !== "normal") {
        if (charKey === "chronomancer") {
          deck.forEach(card => {
            card.fuseBonus = (card.fuseBonus || 0) + 1;
            card.ct = 0;
          });
        } else if (charKey === "alchemist") {
          const hasSpecial = deck.some(c => HAND_DATA[c.name]?.type === "special");
          if (!hasSpecial && deck.length > 0) {
            const spName = SPECIAL_POOL[Math.floor(Math.random() * SPECIAL_POOL.length)];
            deck[deck.length - 1] = createCardObj(spName, 1, 0, 0);
          }
        }
      }
      return deck;
    }

    function openRematchSettings() {
      if (p2p.role !== "host") return;
      populateRematchSelectors();
      const timeLimit = getP2pTurnLimit();
      document.getElementById("rematch-time-limit").value = String(
        timeLimit === null ? config.p2pTurnLimit : timeLimit
      );
      document.getElementById("gameover-modal").style.display = "none";
      document.getElementById("rematch-settings-modal").style.display = "flex";
    }

    function applyRematchHostSettings() {
      const timeInput = document.getElementById("rematch-time-limit");
      const timeLimit = timeInput.valueAsNumber;
      if (!timeInput.checkValidity() || !Number.isInteger(timeLimit) || timeLimit < 0 || timeLimit > 600) {
        timeInput.reportValidity();
        showToast("持ち時間は0〜600秒の整数で入力してください。");
        return false;
      }

      config.char = document.getElementById("rematch-host-char").value;
      config.envMode = document.getElementById("rematch-env").value;
      const rematchRuleOptions = document.querySelectorAll("#rematch-field-rule-options input[data-field-rule]");
      config.fieldRules = Array.from(rematchRuleOptions)
        .filter(input => input.checked)
        .map(input => input.dataset.fieldRule);
      if (config.fieldRules.includes("random")) config.fieldRules = "random";
      updateFieldRuleOptionButtons();
      const hpValue = document.getElementById("rematch-hp").value;
      const turnValue = document.getElementById("rematch-turns").value;
      config.maxHp = hpValue === "random" ? "random" : Number(hpValue);
      config.maxTurns = turnValue === "random" ? "random" : Number(turnValue);
      config.initialHandMode = document.getElementById("rematch-hand").value;
      config.draftMode = document.getElementById("rematch-draft").value;
      config.p2pTurnLimit = timeLimit;

      const buttons = Array.from(document.querySelectorAll("#p2p-turn-limit-options .opt-btn"));
      const matching = buttons.find(button => button.dataset.turnLimit === String(timeLimit));
      buttons.forEach(button => button.classList.toggle("active", button === matching));
      const customWrap = document.getElementById("p2p-turn-limit-custom-wrap");
      customWrap.style.display = matching ? "none" : "block";
      if (!matching) {
        const customButton = buttons.find(button => button.dataset.turnLimit === "custom");
        if (customButton) customButton.classList.add("active");
        document.getElementById("p2p-turn-limit-custom").value = String(timeLimit);
      }
      return true;
    }

    function formatRematchOffer(settings) {
      const env = settings.envMode === "random" ? "ランダム" : (ENVIRONMENTS[settings.envMode]?.name || settings.envMode);
      const fieldRuleText = getConfiguredFieldRuleText(settings.fieldRules ?? settings.battleMode);
      const hp = settings.maxHp === "random" ? "ランダム" : `${settings.maxHp} HP`;
      const turns = settings.maxTurns === "random" ? "ランダム" :
        (Number(settings.maxTurns) === 0 ? "無制限" : `${settings.maxTurns}ターン`);
      const hand = settings.initialHandMode === "random" ? "ランダム手札" : "キャラクター固有";
      const draft = settings.draftMode === "on" ? "ON" : settings.draftMode === "off" ? "OFF" : "ランダム";
      const time = Number(settings.p2pTurnLimit) === 0 ? "無制限" : `${settings.p2pTurnLimit}秒`;
      const hostCharacter = settings.char === "random" ? "ランダム" :
        (CHARACTERS[settings.char]?.name || settings.char);
      return `ホスト: ${hostCharacter}\nフィールド: ${env}\n追加フィールド効果: ${fieldRuleText}\n初期HP: ${hp}\n最大ターン: ${turns}\n初期手札: ${hand}\n初期ドラフト: ${draft}\n持ち時間: ${time}`;
    }

    function sendRematchOffer() {
      if (!p2p.conn || !p2p.conn.open) {
        showToast("相手との接続が切れています。再接続してから再戦してください。");
        return;
      }
      if (!applyRematchHostSettings()) return;
      const settings = {
        char: config.char,
        envMode: config.envMode,
        fieldRules: Array.isArray(config.fieldRules) ? config.fieldRules.slice() : config.fieldRules,
        maxHp: config.maxHp,
        maxTurns: config.maxTurns,
        initialHandMode: config.initialHandMode,
        draftMode: config.draftMode,
        p2pTurnLimit: config.p2pTurnLimit
      };
      p2p.pendingRematchSettings = settings;
      sendP2p({ type: "rematchOffer", settings });
      document.getElementById("rematch-settings-modal").style.display = "none";
      document.getElementById("gameover-modal").style.display = "none";
      const button = document.getElementById("btn-rematch");
      button.disabled = true;
      button.textContent = "⏳ 相手の設定確認を待っています...";
    }

    function showRematchOffer(settings) {
      if (!settings || typeof settings !== "object") return;
      p2p.pendingRematchSettings = settings;
      populateRematchSelectors();
      document.getElementById("rematch-offer-summary").textContent = formatRematchOffer(settings);
      document.getElementById("rematch-confirm-modal").style.display = "flex";
      document.getElementById("gameover-modal").style.display = "none";
    }

    function reconnectP2p() {
      const roomCode = p2p.roomCode;
      if (!roomCode || !p2p.role) return;
      document.getElementById("gameover-modal").style.display = "none";
      if (p2p.role === "guest") {
        document.getElementById("input-room-id").value = roomCode;
        joinPeerRoom();
        setP2pBanner(`🔄 ルーム ${roomCode} へ再接続しています...`);
        const reconnectPeer = p2p.peer;
        setTimeout(() => {
          if (p2p.peer !== reconnectPeer || p2p.active) return;
          showReconnectFailure(`ルーム ${roomCode} に接続できませんでした。ホストが切断するとルームが閉じられている場合があります。ホストにルームを再作成してもらい、もう一度お試しください。`);
        }, 8000);
        return;
      }
      const peer = p2p.peer;
      if (peer && !peer.destroyed) {
        try {
          if (peer.disconnected) peer.reconnect();
          setP2pBanner(`🔄 ルーム ${roomCode} で相手の再接続を待っています...`);
          showToast("相手が同じルームへ再接続すると、新しい対戦を開始します。");
          return;
        } catch (error) {
          console.error("PeerJS reconnect error:", error);
        }
      }
      createPeerRoom(roomCode);
      setP2pBanner(`🔄 ルーム ${roomCode} を再作成しています...`);
    }

    function showReconnectFailure(message) {
      document.getElementById("gameover-title").textContent = "🔌 再接続できません";
      document.getElementById("gameover-title").style.color = "#fbbf24";
      document.getElementById("gameover-msg").textContent = message;
      document.getElementById("btn-reconnect").style.display = "inline-block";
      document.getElementById("gameover-modal").style.display = "flex";
    }

    function resetLocalTacticalState() {
      uiState.setSecretMode = false;
      uiState.selectedOd = "none";
      uiState.dualTargets = ["rock", "scissors"];
      uiState.forgeUsesLeft = 2;
      uiState.afterForgeCallback = null;
      uiState.draftPool = [];
      uiState.draftSelected = [];
      uiState.draftOnComplete = null;
      lastShownEnv = null;
    }

    /*
     * P2P開始payloadを、ホスト画面の「自分=p / 相手=c」形式へ設定します。
     * 以降の通常バトル関数がローカル戦と共通のstate形式を扱えるようにする初期化境界です。
     */
    function applyMatchStartAsHost(payload) {
      p2p.active = true;
      p2p.rejoinRoom = null;
      updateP2pRejoinPanel();
      p2p.pendingBonusSlots = { host: 0, guest: 0 };
      p2p.hostBonusDone = false;
      p2p.guestBonusDone = false;
      p2p.myMove = null;
      p2p.oppMove = null;
      p2p.resolving = false;
      p2p.rematchRequested = false;
      p2p.oppRematchRequested = false;
      p2p.pendingRematchSettings = null;
      p2p.draftLocalDone = false;
      p2p.draftRemoteDone = false;
      resetLocalTacticalState();
      const fieldRules = normalizeFieldRules(payload.fieldRules ?? payload.battleMode);
      const bannedType = fieldRules.includes("rotating_ban") && ALL_ATTR_KEYS.includes(payload.bannedType)
        ? payload.bannedType
        : null;

      state = {
        difficulty: "p2p",
        pCharKey: payload.host.charKey,
        cCharKey: payload.guest.charKey,
        pMaxHp: payload.host.maxHp,
        cMaxHp: payload.guest.maxHp,
        pMaxHand: payload.host.maxHand,
        cMaxHand: payload.guest.maxHand,
        pHp: payload.host.hp,
        cHp: payload.guest.hp,
        pDeck: payload.host.deck,
        cDeck: payload.guest.deck,
        pSecret: null,
        cSecret: null,
        pFogShield: 0,
        cFogShield: 0,
        pLock: null,
        cLock: null,
        pLastType: null,
        cLastType: null,
        pLastPower: 0,
        cLastPower: 0,
        pLastLost: false,
        cLastLost: false,
        turn: 1,
        charge: 0,
        envMode: payload.envMode,
        fieldRules,
        fieldRuleMode: (typeof tutorialMode !== "undefined" && tutorialMode) ? "fixed" : (payload.fieldRuleMode ?? config.fieldRules),
        bannedType,
        env: payload.env,
        maxTurns: payload.maxTurns,
        turnTimeLimit: Number.isFinite(payload.turnTimeLimit) ? payload.turnTimeLimit : 0,
        initialHandMode: payload.initialHandMode || "normal",
        draftMode: payload.draftMode || "off",
        pending: null,
        isInputLocked: false,
        pRevealTurns: 0,
        cRevealTurns: 0
      };

      document.getElementById("player-char-tag").textContent = CHARACTERS[state.pCharKey].name;
      document.getElementById("cpu-char-tag").textContent = CHARACTERS[state.cCharKey].name;
      enterBattleUi(payload.host.name, payload.guest.name, payload.roomCode);
      addLog(`=== P2P対戦開始！${payload.host.name} vs ${payload.guest.name} ===`, "#60a5fa");
      if (state.fieldRules.length) addLog(`🧩 追加フィールド効果: ${getFieldRuleText(state.fieldRules, state.bannedType)}`, "#c4b5fd");
      render();
      syncEnvironmentVisuals(true, "初期フィールド！");

      if (state.draftMode === "on") {
        openInitialDraft(state.pDeck, state.pMaxHand, (logs) => {
          sendP2p({ type: "draftDone", deck: state.pDeck, logs });
          p2p.draftLocalDone = true;
          updateP2pDraftReadiness();
        });
      }
      syncP2pTurnTimer(true);
    }

    /*
     * ゲスト側も同じゲーム状態を作りますが、受け取ったhost/guestの値を
     * 「自分=p / 相手=c」へ反転して格納します。これにより描画や操作処理は役割を意識せずに済みます。
     */
    function applyMatchStartAsGuest(payload) {
      p2p.active = true;
      p2p.rejoinRoom = null;
      updateP2pRejoinPanel();
      p2p.pendingBonusSlots = { host: 0, guest: 0 };
      p2p.hostBonusDone = false;
      p2p.guestBonusDone = false;
      p2p.roomCode = payload.roomCode;
      p2p.myMove = null;
      p2p.oppMove = null;
      p2p.resolving = false;
      p2p.rematchRequested = false;
      p2p.oppRematchRequested = false;
      p2p.pendingRematchSettings = null;
      p2p.draftLocalDone = false;
      p2p.draftRemoteDone = false;
      p2p.oppName = payload.host.name;
      resetLocalTacticalState();
      const fieldRules = normalizeFieldRules(payload.fieldRules ?? payload.battleMode);
      const bannedType = fieldRules.includes("rotating_ban") && ALL_ATTR_KEYS.includes(payload.bannedType)
        ? payload.bannedType
        : null;

      state = {
        difficulty: "p2p",
        pCharKey: payload.guest.charKey,
        cCharKey: payload.host.charKey,
        pMaxHp: payload.guest.maxHp,
        cMaxHp: payload.host.maxHp,
        pMaxHand: payload.guest.maxHand,
        cMaxHand: payload.host.maxHand,
        pHp: payload.guest.hp,
        cHp: payload.host.hp,
        pDeck: payload.guest.deck,
        cDeck: payload.host.deck,
        pSecret: null,
        cSecret: null,
        pFogShield: 0,
        cFogShield: 0,
        pLock: null,
        cLock: null,
        pLastType: null,
        cLastType: null,
        pLastPower: 0,
        cLastPower: 0,
        pLastLost: false,
        cLastLost: false,
        turn: 1,
        charge: 0,
        envMode: payload.envMode,
        fieldRules,
        fieldRuleMode: (typeof tutorialMode !== "undefined" && tutorialMode) ? "fixed" : (payload.fieldRuleMode ?? payload.fieldRules ?? "none"),
        bannedType,
        env: payload.env,
        maxTurns: payload.maxTurns,
        turnTimeLimit: Number.isFinite(payload.turnTimeLimit) ? payload.turnTimeLimit : 0,
        initialHandMode: payload.initialHandMode || "normal",
        draftMode: payload.draftMode || "off",
        pending: null,
        isInputLocked: false,
        pRevealTurns: 0,
        cRevealTurns: 0
      };

      document.getElementById("player-char-tag").textContent = CHARACTERS[state.pCharKey].name;
      document.getElementById("cpu-char-tag").textContent = CHARACTERS[state.cCharKey].name;
      enterBattleUi(payload.guest.name, payload.host.name, payload.roomCode);
      addLog(`=== P2P対戦開始！${payload.guest.name} vs ${payload.host.name} ===`, "#60a5fa");
      if (state.fieldRules.length) addLog(`🧩 追加フィールド効果: ${getFieldRuleText(state.fieldRules, state.bannedType)}`, "#c4b5fd");
      render();
      syncEnvironmentVisuals(true, "初期フィールド！");

      if (state.draftMode === "on") {
        openInitialDraft(state.pDeck, state.pMaxHand, (logs) => {
          sendP2p({ type: "draftDone", deck: state.pDeck, logs });
          p2p.draftLocalDone = true;
          updateP2pDraftReadiness();
        });
      }
      syncP2pTurnTimer(true);
    }

    function updateP2pDraftReadiness() {
      if (!p2p.draftLocalDone || !p2p.draftRemoteDone) {
        if (p2p.draftLocalDone) {
          setP2pBanner(`⏳ ${p2p.oppName} の初期ドラフト完了を待っています...`);
        }
        return;
      }
      state.isInputLocked = false;
      setP2pBanner("");
      render();
      syncP2pTurnTimer(true);
    }

    function enterBattleUi(myLabel, oppLabel, code) {
      document.getElementById("start-screen").style.display = "none";
      document.getElementById("game-screen").style.display = "flex";
      setCustomHandControlsVisible(false);
      document.getElementById("game-screen").classList.remove("tutorial-practice-match");
      document.getElementById("btn-open-tutorial").style.display = "none";
      ["bonus-modal", "discard-modal", "forge-modal", "draft-modal", "gameover-modal", "rematch-settings-modal", "rematch-confirm-modal", "p2p-rules-modal"].forEach(id => document.getElementById(id).style.display = "none");
      clearBattleLog();
      document.getElementById("p2p-chat-log").innerHTML = "";
      const badge = document.getElementById("p2p-room-badge");
      badge.style.display = "inline-block";
      badge.textContent = `⚡ ルーム: ${code || "------"}`;
      document.getElementById("p2p-status-banner").style.display = "none";
      document.getElementById("self-name-label").textContent = `🧑 ${myLabel} (あなた)`;
      document.getElementById("opp-name-label").textContent = `👤 ${oppLabel}`;
      document.getElementById("player-clash").textContent = `${myLabel}: ？`;
      document.getElementById("cpu-clash").textContent = `${oppLabel}: ？`;
      updateChatUiAvailability();
    }

    /*
     * P2Pから届くメッセージの振り分け口です。
     * hello/matchStartは接続・開始、move/turnResultはターン進行、
     * draftDone/bonusDone/nextTurnはターン間の待ち合わせ、rematchOffer等は再戦設定、leaveは切断通知です。
     */
    function handleP2pMessage(msg) {
      if (msg.type === "chat") {
        const sender = sanitizeName(msg.sender || p2p.oppName);
        const text = String(msg.text || "").trim().slice(0, 100);
        if (text) appendChatMessage(sender, text, false);
        return;
      }
      if (msg.type === "hello" && p2p.role === "host") {
        p2p.oppName = sanitizeName(msg.name);
        p2p.guestCharKey = msg.charKey || "guardian";
        const guestCustomDeck = createCustomHandDeck(msg.customHand);
        p2p.guestCustomHandSelection = guestCustomDeck ? msg.customHand : null;
        hostSendMatchStart();
      } else if (msg.type === "matchStart") {
        applyMatchStartAsGuest(msg);
      } else if (msg.type === "handSelectionRequired") {
        showToast("ホストが事前手札を使用します。対戦前に4枚を編成してから再接続してください。");
      } else if (msg.type === "draftDone") {
        state.cDeck = msg.deck;
        (msg.logs || []).forEach(l => addLog(l.text, l.color || "#6ee7b7"));
        p2p.draftRemoteDone = true;
        updateP2pDraftReadiness();
      } else if (msg.type === "move") {
        p2p.oppMove = msg.action;
        if (p2p.role === "host") {
          if (p2p.myMove !== null && p2p.oppMove !== null && !p2p.resolving) {
            hostResolveP2pTurn();
          } else {
            setP2pBanner(`⚡ ${p2p.oppName} は行動を選び終えました！あなたの番です。`);
          }
        }
      } else if (msg.type === "turnResult") {
        const prevPHp = state.pHp;
        const prevCHp = state.cHp;
        const prevCharge = state.charge;

        state.pHp = msg.guest.hp;
        state.cHp = msg.host.hp;
        state.pDeck = msg.guest.deck;
        state.cDeck = msg.host.deck;
        state.pSecret = msg.guest.secret;
        state.cSecret = msg.host.secret;
        state.pFogShield = msg.guest.fogShield || 0;
        state.cFogShield = msg.host.fogShield || 0;
        state.pLock = msg.guest.lock;
        state.cLock = msg.host.lock;
        state.pLastType = msg.guest.lastType ?? null;
        state.cLastType = msg.host.lastType ?? null;
        state.pLastPower = msg.guest.lastPower ?? 0;
        state.cLastPower = msg.host.lastPower ?? 0;
        state.pLastLost = Boolean(msg.guest.lastLost);
        state.cLastLost = Boolean(msg.host.lastLost);
        state.pRevealTurns = Number.isFinite(msg.guestRevealTurns) ? msg.guestRevealTurns : state.pRevealTurns;
        state.cRevealTurns = Number.isFinite(msg.hostRevealTurns) ? msg.hostRevealTurns : state.cRevealTurns;
        state.env = msg.env;
        if (msg.fieldRules !== undefined) state.fieldRules = normalizeFieldRules(msg.fieldRules);
        state.bannedType = ALL_ATTR_KEYS.includes(msg.bannedType) ? msg.bannedType : null;
        state.charge = msg.charge;
        state.turn = msg.turn;

        document.getElementById("player-clash").textContent = `${p2p.playerName}: ${msg.guestClashText}`;
        document.getElementById("cpu-clash").textContent = `${p2p.oppName}: ${msg.hostClashText}`;
        (msg.logs || []).forEach(l => addLog(l.text, l.color || "#f1f5f9"));
        render();
        syncEnvironmentVisuals(false);

        const impact = msg.guestImpact || {};
        const pDiff = state.pHp - prevPHp;
        const cDiff = state.cHp - prevCHp;
        const pDmgTaken = impact.pDmgTaken !== undefined ? impact.pDmgTaken : (pDiff < 0 ? -pDiff : 0);
        const cDmgTaken = impact.cDmgTaken !== undefined ? impact.cDmgTaken : (cDiff < 0 ? -cDiff : 0);
        const pHeal = impact.pHeal !== undefined ? impact.pHeal : (pDiff > 0 ? pDiff : 0);
        const cHeal = impact.cHeal !== undefined ? impact.cHeal : (cDiff > 0 ? cDiff : 0);
        const chgDelta = impact.chargeDelta !== undefined ? impact.chargeDelta : (state.charge > prevCharge ? state.charge - prevCharge : 0);

        triggerCrashImpact({
          outcome: impact.outcome || "none",
          pDmgTaken,
          cDmgTaken,
          pHeal,
          cHeal,
          chargeDelta: chgDelta,
          chargeReset: Boolean(impact.chargeReset),
          usedOd: impact.usedOd || "none",
          isHighImpactCard: Boolean(impact.isHighImpactCard),
          damageBreakdown: impact.damageBreakdown || msg.damageBreakdown || ""
        });

        if (msg.gameOver) {
          state.isInputLocked = true;
          clearP2pTurnTimer();
          setP2pBanner("");
          showGameOver(Boolean(msg.timeUp));
          return;
        }

        const bonusSlots = msg.bonusSlots || {
          host: msg.bonusFor === "host" ? 1 : 0,
          guest: msg.bonusFor === "guest" ? 1 : 0
        };
        p2p.pendingBonusSlots = bonusSlots;
        p2p.hostBonusDone = bonusSlots.host === 0;
        p2p.guestBonusDone = bonusSlots.guest === 0;
        const localBonusSlots = bonusSlots[p2p.role] || 0;
        const hasBonus = bonusSlots.host > 0 || bonusSlots.guest > 0;
        if (localBonusSlots > 0) {
          state.bonusSlotsRemaining = localBonusSlots;
          setP2pBanner("★ ボーナスカードを選択してください！");
          openBonusModal();
        } else if (hasBonus) {
          state.isInputLocked = true;
          setP2pBanner(`⏳ ${p2p.oppName} がボーナスカードを選択しています...`);
        } else {
          p2p.myMove = null;
          p2p.oppMove = null;
          uiState.selectedOd = "none";
          uiState.setSecretMode = false;
          state.isInputLocked = false;
          setP2pBanner("");
          render();
          syncP2pTurnTimer(true);
        }
      } else if (msg.type === "bonusDone") {
        if (p2p.role === "host") {
          state.cDeck = msg.deck;
          (msg.logs || []).forEach(l => addLog(l.text, l.color || "#fbbf24"));
          p2p.guestBonusDone = true;
          if (p2p.hostBonusDone) advanceToNextTurnHost(msg.logs || []);
        }
      } else if (msg.type === "syncState") {
        state.charge = Number.isFinite(msg.charge) ? msg.charge : state.charge;
        state.cDeck = Array.isArray(msg.deck) ? msg.deck : state.cDeck;
        if (msg.log) addLog(msg.log, "#38bdf8");
        render();
      } else if (msg.type === "nextTurn") {
        state.turn = msg.turn;
        state.env = msg.env;
        if (msg.fieldRules !== undefined) state.fieldRules = normalizeFieldRules(msg.fieldRules);
        state.bannedType = ALL_ATTR_KEYS.includes(msg.bannedType) ? msg.bannedType : null;
        state.pRevealTurns = Number.isFinite(msg.guestRevealTurns) ? msg.guestRevealTurns : state.pRevealTurns;
        state.cRevealTurns = Number.isFinite(msg.hostRevealTurns) ? msg.hostRevealTurns : state.cRevealTurns;
        state.pDeck = msg.guestDeck;
        state.cDeck = msg.hostDeck;
        state.pSecret = msg.guestSecret;
        state.cSecret = msg.hostSecret;
        (msg.logs || []).forEach(l => addLog(l.text, l.color || "#fbbf24"));
        p2p.myMove = null;
        p2p.oppMove = null;
        uiState.selectedOd = "none";
        uiState.setSecretMode = false;
        state.isInputLocked = false;
        setP2pBanner("");
        render();
        syncEnvironmentVisuals(false);
        syncP2pTurnTimer(true);
      } else if (msg.type === "rematchRequest") {
        p2p.oppRematchRequested = true;
        const btn = document.getElementById("btn-rematch");
        if (!p2p.rematchRequested) {
          btn.disabled = false;
          btn.textContent = `🔥 ${p2p.oppName}が再戦を希望！（クリックで開始）`;
        } else if (p2p.role === "host") {
          openRematchSettings();
        }
      } else if (msg.type === "rematchOffer" && p2p.role === "guest") {
        showRematchOffer(msg.settings);
      } else if (msg.type === "rematchAccept" && p2p.role === "host") {
        if (!p2p.pendingRematchSettings) return;
        p2p.guestCharKey = Object.prototype.hasOwnProperty.call(CHARACTERS, msg.charKey)
          ? msg.charKey
          : "guardian";
        const guestCustomDeck = createCustomHandDeck(msg.customHand);
        p2p.guestCustomHandSelection = guestCustomDeck ? msg.customHand : null;
        hostSendMatchStart();
      } else if (msg.type === "rematchDecline") {
        p2p.rematchRequested = false;
        p2p.oppRematchRequested = false;
        p2p.pendingRematchSettings = null;
        document.getElementById("rematch-settings-modal").style.display = "none";
        document.getElementById("rematch-confirm-modal").style.display = "none";
        const btn = document.getElementById("btn-rematch");
        btn.disabled = false;
        btn.textContent = "🔄 同じ相手と再戦する";
        document.getElementById("gameover-modal").style.display = "flex";
        showToast("再戦はキャンセルされました。");
      } else if (msg.type === "leave") {
        handlePeerDisconnected();
      }
    }

    function handlePeerDisconnected() {
      if (!p2p.active && document.getElementById("room-wait-box").style.display !== "block") return;
      clearP2pTurnTimer();
      p2p.active = false;
      p2p.rematchRequested = false;
      p2p.oppRematchRequested = false;
      p2p.pendingRematchSettings = null;
      state.isInputLocked = true;
      updateChatUiAvailability();
      setP2pBanner(`⚠️ ${p2p.oppName} とのP2P接続が切れました。`);
      document.getElementById("rematch-settings-modal").style.display = "none";
      document.getElementById("rematch-confirm-modal").style.display = "none";
      document.getElementById("room-wait-box").style.display = "none";
      document.getElementById("p2p-lobby-actions").style.display = "grid";
      document.getElementById("gameover-title").textContent = "🔌 相手が切断しました";
      document.getElementById("gameover-title").style.color = "#fbbf24";
      document.getElementById("gameover-msg").textContent = `対戦相手との通信が終了しました。ルーム ${p2p.roomCode || ""} へ再接続すると、同じ設定で新しい対戦を始めます。`;
      document.getElementById("btn-rematch").style.display = "none";
      document.getElementById("btn-reconnect").style.display = p2p.role ? "inline-block" : "none";
      document.getElementById("gameover-modal").style.display = "flex";
    }

    // 接続・Peerオブジェクトだけを閉じます。画面遷移や対戦状態の初期化は呼び出し側が担当します。
    function cleanupPeerOnly() {
      const conn = p2p.conn;
      const peer = p2p.peer;
      p2p.conn = null;
      p2p.peer = null;
      if (conn && conn.open) {
        try { conn.send({ type: "leave" }); } catch (e) {}
      }
      if (conn) { try { conn.close(); } catch (e) {} }
      if (peer) { try { peer.destroy(); } catch (e) {} }
      updateChatUiAvailability();
    }

    function leaveP2p(returnToTitle) {
      p2p.rejoinRoom = returnToTitle && p2p.role && p2p.roomCode
        ? { role: p2p.role, roomCode: p2p.roomCode, playerName: p2p.playerName }
        : null;
      clearP2pTurnTimer();
      p2p.active = false;
      p2p.pendingRematchSettings = null;
      document.getElementById("room-wait-box").style.display = "none";
      cleanupPeerOnly();
      p2p.role = null;
      p2p.roomCode = null;
      p2p.myMove = null;
      p2p.oppMove = null;
      p2p.pendingRematchSettings = null;
      document.getElementById("btn-join-room").disabled = false;
      document.getElementById("btn-create-room").disabled = false;
      setP2pStatus("待機中");
      document.getElementById("p2p-room-badge").style.display = "none";
      document.getElementById("btn-reconnect").style.display = "none";
      document.getElementById("rematch-settings-modal").style.display = "none";
      document.getElementById("rematch-confirm-modal").style.display = "none";
      document.getElementById("p2p-lobby-actions").style.display = "grid";
      updateP2pRejoinPanel();
      if (returnToTitle) {
        resetToTitle();
        document.querySelector('.mode-tab-btn[data-mode="p2p"]').click();
      }
    }

    function rejoinPreviousP2pRoom() {
      const previousRoom = p2p.rejoinRoom;
      if (!previousRoom) return;
      document.getElementById("p2p-player-name").value = previousRoom.playerName;
      p2p.role = previousRoom.role;
      p2p.roomCode = previousRoom.roomCode;
      p2p.playerName = previousRoom.playerName;
      document.getElementById("p2p-rejoin-panel").style.display = "none";
      reconnectP2p();
    }

    /*
     * DOMContentLoaded後に、データから設定ボタンを生成し、画面操作のイベントを登録します。
     * HTML側には反復生成する選択肢を空のコンテナで用意し、キャラクターや設定値の追加は
     * ここで共通データから組み立てます。ゲーム中の各操作は専用関数へ委譲します。
     */
    document.addEventListener("DOMContentLoaded", () => {
      loadSavedCustomHand();
      const charGrid = document.getElementById("char-options");
      const playerCharOptions = [
        ["random", { name:"🎲 ランダム", desc:"毎回ランダムに選択" }],
        ...Object.entries(CHARACTERS)
      ];
      playerCharOptions.forEach(([key, c], i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "char-btn" + (i === 0 ? " active" : "");
        b.dataset.char = key;
        b.innerHTML = `<span class="char-name">${c.name}</span><span class="char-desc">${c.desc}</span>`;
        b.addEventListener("click", () => {
          config.char = key;
          charGrid.querySelectorAll(".char-btn").forEach(x => x.classList.remove("active"));
          b.classList.add("active");
        });
        charGrid.appendChild(b);
      });

      const openHandSelectBtn = document.getElementById("open-hand-select-btn");
      if (openHandSelectBtn) {
        openHandSelectBtn.addEventListener("click", () => {
          ensureCustomHandModalBody();
          const cards = Object.entries(HAND_DATA).map(([name, info], idx) => ({
            id: `${name}_${idx}`,
            name,
            type: info.type,
            ct: info.cooldown,
            cost: info.cooldown
          }));
          openCustomHandModal(cards, 4, (chosen) => {
            selectedCustomSlots.rock = chosen.find(c => c.type === "rock") || null;
            selectedCustomSlots.scissors = chosen.find(c => c.type === "scissors") || null;
            selectedCustomSlots.paper = chosen.find(c => c.type === "paper") || null;
            selectedCustomSlots.special = chosen.find(c => c.type === "special") || null;
            saveCustomHand();
            updateCustomHandPreviewBadge();
            showToast("事前手札を更新しました。");
          });
        });
      }

      const cpuCharGrid = document.getElementById("cpu-char-options");
      const cpuCharOptions = [
        ["random", { name:"🎲 ランダム", desc:"毎回ランダムに選択" }],
        ...Object.entries(CHARACTERS)
      ];
      cpuCharOptions.forEach(([key, character], i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "char-btn" + (i === 0 ? " active" : "");
        b.dataset.cpuChar = key;
        b.innerHTML = `<span class="char-name">${character.name}</span><span class="char-desc">${character.desc}</span>`;
        b.addEventListener("click", () => {
          config.cpuChar = key;
          cpuCharGrid.querySelectorAll(".char-btn").forEach(x => x.classList.remove("active"));
          b.classList.add("active");
        });
        cpuCharGrid.appendChild(b);
      });

      [["#env-options","envMode","env"],["#hp-options","maxHp","val"],["#turn-options","maxTurns","val"],["#hand-options","initialHandMode","hand"],["#draft-options","draftMode","draft"]].forEach(([sel,key,data]) => {
        document.querySelectorAll(`${sel} .opt-btn`).forEach(btn => btn.addEventListener("click", () => {
          const value = btn.dataset[data];
          config[key] = data === "val" && value !== "random" ? Number(value) : value;
          document.querySelectorAll(`${sel} .opt-btn`).forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
        }));
      });

      const fieldRuleButtons = document.querySelectorAll("#field-rule-options .opt-btn");
      fieldRuleButtons.forEach(button => button.addEventListener("click", () => {
        const selectedRule = button.dataset.fieldRule;
        if (selectedRule === "random") {
          config.fieldRules = "random";
        } else if (selectedRule === "none") {
          config.fieldRules = [];
        } else {
          const selectedRules = Array.isArray(config.fieldRules) ? config.fieldRules.slice() : [];
          config.fieldRules = selectedRules.includes(selectedRule)
            ? selectedRules.filter(rule => rule !== selectedRule)
            : [...selectedRules, selectedRule];
        }
        updateFieldRuleOptionButtons();
      }));
      updateFieldRuleOptionButtons();

      document.getElementById("rematch-field-rule-options").addEventListener("change", (event) => {
        const changedInput = event.target.closest("input[data-field-rule]");
        if (!changedInput) return;
        const options = document.querySelectorAll("#rematch-field-rule-options input[data-field-rule]");
        if (changedInput.dataset.fieldRule === "random" && changedInput.checked) {
          options.forEach(input => { if (input !== changedInput) input.checked = false; });
        } else if (changedInput.checked) {
          options.forEach(input => { if (input.dataset.fieldRule === "random") input.checked = false; });
        }
      });

      const turnLimitOptions = document.querySelectorAll("#p2p-turn-limit-options .opt-btn");
      const customTurnLimitWrap = document.getElementById("p2p-turn-limit-custom-wrap");
      const customTurnLimitInput = document.getElementById("p2p-turn-limit-custom");
      turnLimitOptions.forEach(btn => btn.addEventListener("click", () => {
        turnLimitOptions.forEach(option => option.classList.remove("active"));
        btn.classList.add("active");
        const isCustom = btn.dataset.turnLimit === "custom";
        customTurnLimitWrap.style.display = isCustom ? "block" : "none";
        if (isCustom) {
          customTurnLimitInput.focus();
          if (customTurnLimitInput.checkValidity()) config.p2pTurnLimit = Number(customTurnLimitInput.value);
        } else {
          config.p2pTurnLimit = Number(btn.dataset.turnLimit);
        }
      }));
      customTurnLimitInput.addEventListener("input", () => {
        if (customTurnLimitWrap.style.display !== "none" && customTurnLimitInput.checkValidity()) {
          config.p2pTurnLimit = Number(customTurnLimitInput.value);
        }
      });
      populateRematchSelectors();

      document.getElementById("btn-randomize-settings").addEventListener("click", () => {
        Object.assign(config, {
          char:"random",
          cpuChar:"random",
          envMode:"random",
          fieldRules:"random",
          maxHp:"random",
          maxTurns:"random",
          initialHandMode:"random",
          draftMode:"random"
        });
        const activateOption = (selector, dataKey, value) => {
          document.querySelectorAll(selector).forEach(btn => {
            btn.classList.toggle("active", btn.dataset[dataKey] === value);
          });
        };
        activateOption("#char-options .char-btn", "char", "random");
        activateOption("#cpu-char-options .char-btn", "cpuChar", "random");
        activateOption("#env-options .opt-btn", "env", "random");
        config.fieldRules = "random";
        updateFieldRuleOptionButtons();
        activateOption("#hp-options .opt-btn", "val", "random");
        activateOption("#turn-options .opt-btn", "val", "random");
        activateOption("#hand-options .opt-btn", "hand", "random");
        activateOption("#draft-options .opt-btn", "draft", "random");
        showToast("対戦設定をすべてランダムにしました。");
      });

      document.querySelectorAll(".diff-btn").forEach(b => b.addEventListener("click", () => startGame(b.dataset.diff)));

      document.querySelectorAll(".mode-tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".mode-tab-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const isP2p = btn.dataset.mode === "p2p";
          document.getElementById("cpu-mode-panel").style.display = isP2p ? "none" : "block";
          document.getElementById("p2p-mode-panel").style.display = isP2p ? "block" : "none";
          document.getElementById("p2p-mode-panel").classList.toggle("p2p-layout-active", isP2p);
          document.getElementById("guest-rule-note").style.display = isP2p ? "inline" : "none";
        });
      });

      document.getElementById("p2p-player-name").value = generateDefaultName();
      document.getElementById("btn-create-room").addEventListener("click", () => {
        p2p.rejoinRoom = null;
        updateP2pRejoinPanel();
        createPeerRoom();
      });
      document.getElementById("btn-join-room").addEventListener("click", () => {
        p2p.rejoinRoom = null;
        updateP2pRejoinPanel();
        joinPeerRoom();
      });
      document.getElementById("btn-rejoin-room").addEventListener("click", rejoinPreviousP2pRoom);
      document.getElementById("btn-cancel-room").addEventListener("click", () => leaveP2p(false));
      document.getElementById("btn-p2p-rules").addEventListener("click", () => {
        updateP2pRulesSummary();
        document.getElementById("p2p-rules-modal").style.display = "flex";
      });
      document.getElementById("btn-close-p2p-rules").addEventListener("click", () => {
        document.getElementById("p2p-rules-modal").style.display = "none";
      });
      document.getElementById("btn-copy-room").addEventListener("click", () => {
        if (!p2p.roomCode) return;
        const roomCode = p2p.roomCode;
        const copyFallback = () => {
          const textarea = document.createElement("textarea");
          textarea.value = roomCode;
          textarea.style.position = "fixed";
          textarea.style.opacity = "0";
          document.body.appendChild(textarea);
          textarea.select();
          let copied = false;
          try { copied = document.execCommand("copy"); } catch (e) { copied = false; }
          textarea.remove();
          return copied;
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(roomCode).then(() => {
            showToast(`ルームID「${roomCode}」をコピーしました！`);
          }).catch(() => {
            showToast(copyFallback() ? `ルームID「${roomCode}」をコピーしました！` : `ルームIDは「${roomCode}」です`);
          });
        } else if (copyFallback()) {
          showToast(`ルームID「${roomCode}」をコピーしました！`);
        } else {
          showToast(`ルームIDは「${roomCode}」です`);
        }
      });

      const chatForm = document.getElementById("p2p-chat-form");
      const chatInput = document.getElementById("p2p-chat-input");
      const chatSendBtn = document.getElementById("btn-send-chat");
      const triggerChatSend = () => {
        const val = chatInput.value;
        chatInput.value = "";
        sendChatText(val);
      };
      chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        triggerChatSend();
      });
      chatSendBtn.addEventListener("click", triggerChatSend);
      document.querySelectorAll(".quick-chat-btn").forEach(btn => {
        btn.addEventListener("click", () => sendChatText(btn.dataset.quick));
      });
      updateChatUiAvailability();

      document.getElementById("hand-sort").addEventListener("change", event => {
        uiState.handSort = event.target.value;
        render();
      });
      document.getElementById("hand-filter").addEventListener("change", event => {
        uiState.handFilter = event.target.value;
        render();
      });
      document.addEventListener("keydown", event => {
        const target = event.target;
        if (target instanceof HTMLElement &&
            (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;

        if (event.key === "Escape") {
          const modalActions = [
            ["battle-log-modal", "btn-toggle-battle-log"],
            ["p2p-rules-modal", "btn-close-p2p-rules"],
            ["help-modal", "btn-close-help"],
            ["bonus-modal", "btn-skip-bonus"],
            ["forge-modal", "btn-close-forge"],
            ["discard-modal", "btn-cancel-discard"],
            ["rematch-settings-modal", "btn-cancel-rematch-settings"],
            ["rematch-confirm-modal", "btn-decline-rematch-offer"]
          ];
          for (const [modalId, buttonId] of modalActions) {
            const modal = document.getElementById(modalId);
            if (modal?.style.display === "flex") {
              document.getElementById(buttonId)?.click();
              event.preventDefault();
              return;
            }
          }
          if (state && uiState.setSecretMode && !state.isInputLocked) {
            uiState.setSecretMode = false;
            render();
            event.preventDefault();
          }
          return;
        }

        if (event.key.toLowerCase() === "h" && state && !state.isInputLocked) {
          const help = document.getElementById("help-modal");
          help.style.display = help.style.display === "flex" ? "none" : "flex";
          event.preventDefault();
          return;
        }
        if ((event.key === "Enter" || event.key === " ") &&
            target instanceof HTMLElement &&
            (target.matches("#player-hand .card") || target.matches(".modal-content .card"))) {
          event.preventDefault();
          target.click();
          return;
        }
        if (/^[1-6]$/.test(event.key)) {
          const visibleModal = Array.from(document.querySelectorAll(".modal-backdrop"))
            .find(modal => modal.style.display === "flex");
          const cardSelector = visibleModal
            ? (["bonus-modal", "discard-modal", "forge-modal", "draft-modal"].includes(visibleModal.id)
              ? `#${visibleModal.id} .card`
              : null)
            : (state && !state.isInputLocked ? "#player-hand .card" : null);
          if (!cardSelector) return;
          const card = document.querySelectorAll(cardSelector)[Number(event.key) - 1];
          if (card) {
            card.click();
            event.preventDefault();
          }
        }
      });

      document.querySelectorAll(".dual-attr-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          if (state.isInputLocked) return;
          toggleDualAttribute(btn.dataset.attr);
        });
      });

      document.getElementById("btn-toggle-set-secret").addEventListener("click", () => {
        if (state.isInputLocked) return;
        if (hasFieldRule("no_tactics")) {
          showToast("このフィールド効果では伏せ札を使用できません。");
          return;
        }
        if (state.tutorialMode && tutorialPractice.active && tutorialPractice.step < TUTORIAL_PRACTICE_STEPS.length) {
          const tutorialStep = TUTORIAL_PRACTICE_STEPS[tutorialPractice.step];
          if (tutorialStep.type !== "secretSet") {
            showToast("練習中は、画面の案内に従って操作してください。");
            return;
          }
        }
        if (state.pSecret) {
          showToast("すでに伏せ札がセットされています。先に起動するか戻してください。");
          return;
        }
        uiState.setSecretMode = !uiState.setSecretMode;
        render();
      });
      document.getElementById("btn-play-secret").addEventListener("click", () => {
        if (state.isInputLocked || !state.pSecret) return;
        if (hasFieldRule("no_tactics")) {
          showToast("このフィールド効果では伏せ札を使用できません。");
          return;
        }
        submitAction({ mode: "playSecret" });
      });
      document.getElementById("btn-clear-secret").addEventListener("click", () => {
        if (state.isInputLocked || !state.pSecret) return;
        if (state.pDeck.length >= state.pMaxHand) {
          showToast("手札が上限のため伏せ札を戻せません。");
          return;
        }
        state.pDeck.push({ ...state.pSecret, ct: 0 });
        state.pSecret = null;
        uiState.setSecretMode = false;
        addLog("↩️ 伏せ札を手札に戻しました。", "#cbd5e1");
        render();
      });

      document.querySelectorAll(".od-opt-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const odKey = btn.dataset.od;
          if (hasFieldRule("no_tactics") && odKey !== "none") {
            showToast("このフィールド効果ではオーバードライブを使用できません。");
            return;
          }
          const tutorialStep = state.tutorialMode && tutorialPractice.active
            ? TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]
            : null;
          if (tutorialStep && tutorialStep.requiredOd && tutorialStep.requiredOd !== odKey) {
            showToast(`練習中は「${OD_META[tutorialStep.requiredOd].label}」を選択してください。`);
            return;
          }
          const cost = OD_META[odKey].cost;
          if (state.charge < cost) {
            showToast(`チャージが足りません（必要: ${cost}）`);
            return;
          }
          uiState.selectedOd = odKey;
          render();
        });
      });

      document.getElementById("btn-charge-draw").addEventListener("click", executeChargeDraw);

      document.getElementById("btn-confirm-draft").addEventListener("click", confirmInitialDraft);
      document.getElementById("btn-open-forge").addEventListener("click", () => openForgeModal(null));
      document.getElementById("btn-close-forge").addEventListener("click", () => {
        document.getElementById("forge-modal").style.display = "none";
      });

      document.getElementById("btn-back-title").addEventListener("click", () => {
        if (p2p.role) leaveP2p(true);
        else resetToTitle();
      });
      document.getElementById("btn-restart").addEventListener("click", () => {
        if (p2p.role) leaveP2p(true);
        else resetToTitle();
      });
      document.getElementById("btn-rematch").addEventListener("click", () => {
        if (!p2p.active) return;
        p2p.rematchRequested = true;
        const btn = document.getElementById("btn-rematch");
        btn.disabled = true;
        btn.textContent = p2p.role === "host" && p2p.oppRematchRequested
          ? "⏳ 再戦設定を準備しています..."
          : "⏳ 相手の再戦希望を待っています...";
        sendP2p({ type: "rematchRequest" });
        if (p2p.role === "host" && p2p.oppRematchRequested) {
          openRematchSettings();
        }
      });
      document.getElementById("btn-reconnect").addEventListener("click", reconnectP2p);
      document.getElementById("btn-send-rematch-offer").addEventListener("click", sendRematchOffer);
      document.getElementById("btn-cancel-rematch-settings").addEventListener("click", () => {
        p2p.rematchRequested = false;
        p2p.oppRematchRequested = false;
        p2p.pendingRematchSettings = null;
        sendP2p({ type: "rematchDecline" });
        document.getElementById("rematch-settings-modal").style.display = "none";
        document.getElementById("gameover-modal").style.display = "flex";
        const btn = document.getElementById("btn-rematch");
        btn.disabled = false;
        btn.textContent = "🔄 同じ相手と再戦する";
      });
      document.getElementById("btn-accept-rematch-offer").addEventListener("click", () => {
        if (!p2p.conn || !p2p.conn.open) {
          showToast("相手との接続が切れています。再接続してから確認してください。");
          return;
        }
        const charKey = document.getElementById("rematch-guest-char").value;
        if (!Object.prototype.hasOwnProperty.call(CHARACTERS, charKey) && charKey !== "random") {
          showToast("キャラクター設定が無効です。");
          return;
        }
        config.char = charKey;
        sendP2p({ type: "rematchAccept", charKey, customHand: getCustomHandSelectionNames() });
        document.getElementById("rematch-confirm-modal").style.display = "none";
        showToast("ホストが新しい対戦を開始するのを待っています。");
      });
      document.getElementById("btn-decline-rematch-offer").addEventListener("click", () => {
        p2p.rematchRequested = false;
        p2p.oppRematchRequested = false;
        p2p.pendingRematchSettings = null;
        sendP2p({ type: "rematchDecline" });
        document.getElementById("rematch-confirm-modal").style.display = "none";
        document.getElementById("gameover-modal").style.display = "flex";
        showToast("再戦をキャンセルしました。");
      });

      document.getElementById("btn-pass-turn").addEventListener("click", () => submitAction({ mode: "pass" }));
      document.getElementById("btn-skip-bonus").addEventListener("click", skipBonus);
      document.getElementById("btn-hide-bonus").addEventListener("click", toggleBonusVisibility);
      document.getElementById("btn-cancel-discard").addEventListener("click", cancelDiscard);

      const soundBtn = document.getElementById("btn-toggle-sound");
      if (soundBtn) {
        soundBtn.addEventListener("click", () => {
          SFX.enabled = !SFX.enabled;
          soundBtn.textContent = SFX.enabled ? "🔊 効果音: ON" : "🔇 効果音: OFF";
          if (SFX.enabled) SFX.play("click");
        });
      }

      const effectsBtn = document.getElementById("btn-toggle-effects");
      if (effectsBtn) {
        reducedEffects = localStorage.getItem("thbReducedEffects") === "true";
        document.body.classList.toggle("reduced-effects", reducedEffects);
        const updateEffectsButton = () => {
          effectsBtn.textContent = reducedEffects ? "✨ 演出: 控えめ" : "✨ 演出: 通常";
          effectsBtn.setAttribute("aria-pressed", String(reducedEffects));
        };
        updateEffectsButton();
        effectsBtn.addEventListener("click", () => {
          reducedEffects = !reducedEffects;
          localStorage.setItem("thbReducedEffects", String(reducedEffects));
          document.body.classList.toggle("reduced-effects", reducedEffects);
          updateEffectsButton();
        });
      }

      initHelpModal();
      initTutorialModal();
    });

    /*
     * 読み物型チュートリアルの表示制御です。説明文・進捗・ボタンだけを切り替え、
     * 実際にカードを操作する練習対戦は別のTUTORIAL_PRACTICE_STEPSで管理します。
     */
    function initTutorialModal() {
      const modal = document.getElementById("tutorial-modal");
      const openButton = document.getElementById("btn-open-tutorial");
      const stepTitle = document.getElementById("tutorial-title");
      const stepDescription = document.getElementById("tutorial-description");
      const stepCurrent = document.getElementById("tutorial-step-current");
      const stepTotal = document.getElementById("tutorial-step-total");
      const progress = modal.querySelector(".tutorial-progress");
      const progressFill = document.getElementById("tutorial-progress-fill");
      const backButton = document.getElementById("btn-tutorial-back");
      const nextButton = document.getElementById("btn-tutorial-next");
      const practiceButton = document.getElementById("btn-start-tutorial-practice");
      const steps = [
        {
          title: "対戦の目標",
          description: "相手のHPを0にすると勝利です。最大ターン数を設定した場合は、終了時にHPが多い方が勝ちます。CPU対戦では、キャラクターや設定を選んでから難易度を押すと対戦が始まります。"
        },
        {
          title: "カードの見方",
          description: "手札のカードには名前、効果、基本CTが表示されています。使いたいカードをクリックして出します。CTが残っているカードは暗く表示され、使用できません。"
        },
        {
          title: "属性の相性",
          description: "基本の相性は「グー系 ＞ チョキ系 ＞ パー系 ＞ グー系」です。同じ属性同士では、パワーが高いカードが勝ちます。特殊系カードには、独自の効果があります。"
        },
        {
          title: "CTと再使用",
          description: "カードを使うとCTが設定され、CTが0になると再び使えます。ターンが進むとCTが減ります。フィールド環境やカードの効果で、CTの進み方が変わることもあります。"
        },
        {
          title: "フィールド環境",
          description: "画面上部には現在のフィールド環境とルールが表示されます。環境によって、ダメージやCT、カードの効果が変化するため、カードを出す前に確認しましょう。"
        },
        {
          title: "敗北ボーナス",
          description: "対戦中に負けると、敗北ボーナスのカードを選べます。すでに持っているカードを選ぶと、手札枠を増やさずに合成してレベルアップします。追加しない場合は見送ることもできます。"
        },
        {
          title: "チャージと戦術",
          description: "あいこやカード効果などでチャージが増えることがあります。チャージがたまるとオーバードライブを使えます。伏せ札や属性指定などの戦術は、慣れてから試してみましょう。"
        }
      ];
      let currentStep = 0;

      const renderStep = () => {
        const step = steps[currentStep];
        const progressValue = currentStep + 1;
        stepTitle.textContent = step.title;
        stepDescription.textContent = step.description;
        stepCurrent.textContent = String(progressValue);
        stepTotal.textContent = String(steps.length);
        progress.setAttribute("aria-valuemax", String(steps.length));
        progress.setAttribute("aria-valuenow", String(progressValue));
        progressFill.style.width = `${(progressValue / steps.length) * 100}%`;
        backButton.disabled = currentStep === 0;
        nextButton.textContent = currentStep === steps.length - 1 ? "終了する" : "次へ →";
      };

      const closeTutorial = () => {
        modal.style.display = "none";
        openButton.focus();
      };

      openButton.addEventListener("click", () => {
        currentStep = 0;
        renderStep();
        modal.style.display = "flex";
        nextButton.focus();
      });
      practiceButton.addEventListener("click", () => {
        modal.style.display = "none";
        startTutorialPractice();
      });
      backButton.addEventListener("click", () => {
        if (currentStep === 0) return;
        currentStep -= 1;
        renderStep();
      });
      nextButton.addEventListener("click", () => {
        if (currentStep === steps.length - 1) {
          closeTutorial();
          return;
        }
        currentStep += 1;
        renderStep();
      });
      document.getElementById("btn-tutorial-skip").addEventListener("click", closeTutorial);
      document.getElementById("btn-close-tutorial").addEventListener("click", closeTutorial);
      document.getElementById("btn-exit-tutorial-practice").addEventListener("click", finishTutorialPractice);
      document.getElementById("btn-previous-tutorial-practice").addEventListener("click", rewindTutorialPracticeStep);
      document.getElementById("btn-continue-tutorial-practice").addEventListener("click", advanceTutorialPracticeStep);
      modal.addEventListener("click", e => {
        if (e.target === modal) closeTutorial();
      });
      document.addEventListener("keydown", e => {
        if (e.key === "Escape" && modal.style.display === "flex") {
          e.preventDefault();
          closeTutorial();
        }
      });
      renderStep();
    }

    function attachAreaPin(selector, label) {
      const target = selector === "#game-screen > .status-bar:nth-of-type(2)"
        ? document.querySelectorAll("#game-screen > .status-bar")[0]
        : document.querySelector(selector);
      if (!target) return;
      const pin = document.createElement("span");
      pin.className = "tutorial-area-pin";
      pin.textContent = label;
      target.appendChild(pin);
    }

    /*
     * 練習用の対戦を初期状態から開始します。
     * チュートリアル用CPU・カード・HPを用意したあと、最初の案内を表示します。
     */
    function startTutorialPractice() {
      if (p2p.role) leaveP2p(false);
      const cpuModeButton = document.querySelector('.mode-tab-btn[data-mode="cpu"]');
      if (!cpuModeButton.classList.contains("active")) cpuModeButton.click();
      tutorialPractice = { active: true, step: 0, snapshots: [] };
      startGame("easy", true);
      saveTutorialPracticeCheckpoint();
      document.getElementById("tutorial-coach").focus();
    }

    /*
     * チュートリアル段階を画面下のガイドへ反映します。
     * notice段階だけ「次へ」を見せ、カード選択や勝敗が必要な段階では実操作へ誘導します。
     */
    function clearTutorialVisualHelpers() {
      document.querySelectorAll(".tutorial-focus-area").forEach(el => el.classList.remove("tutorial-focus-area"));
      document.querySelectorAll(".tutorial-area-pin").forEach(el => el.remove());
      const screen = document.getElementById("game-screen");
      if (screen) {
        screen.classList.remove("tut-show-tactics", "tut-show-od", "tut-show-secret");
      }
    }

    function attachAreaPin(selector, label) {
      const target = document.querySelector(selector);
      if (!target) return;
      const pin = document.createElement("span");
      pin.className = "tutorial-area-pin";
      pin.textContent = label;
      target.appendChild(pin);
    }

    function renderTutorialPracticeGuide() {
      const panel = document.getElementById("tutorial-coach");
      clearTutorialVisualHelpers();

      if (!tutorialPractice.active || !state.tutorialMode) {
        panel.style.display = "none";
        return;
      }

      const screen = document.getElementById("game-screen");
      const progress = document.getElementById("tutorial-coach-progress");
      const title = document.getElementById("tutorial-coach-title");
      const description = document.getElementById("tutorial-coach-description");
      const previousButton = document.getElementById("btn-previous-tutorial-practice");
      const continueButton = document.getElementById("btn-continue-tutorial-practice");
      const exitButton = document.getElementById("btn-exit-tutorial-practice");

      const isComplete = tutorialPractice.step >= TUTORIAL_PRACTICE_STEPS.length;
      const step = TUTORIAL_PRACTICE_STEPS[tutorialPractice.step];

      // 段階に応じた戦術UIのアンロック
      if (isComplete || step?.unlockOd || step?.unlockSecret) {
        screen.classList.add("tut-show-tactics", "tut-show-od");
      }
      if (isComplete || step?.unlockSecret) {
        screen.classList.add("tut-show-secret");
      }

      progress.textContent = isComplete
        ? "🎉 全ステップ完了！"
        : `練習対戦 ${tutorialPractice.step + 1} / ${TUTORIAL_PRACTICE_STEPS.length}`;
      title.textContent = isComplete ? "チュートリアル完了！自由に対戦しよう" : step.title;

      description.replaceChildren();
      if (isComplete) {
        description.textContent = "基本ルールからオーバードライブ・伏せ札まで体験しました。このままCPUと自由に対戦を続けられます！";
        exitButton.textContent = "自由対戦を続ける（ガイド終了）";
      } else {
        if (step.actionHint) {
          const actionEl = document.createElement("div");
          actionEl.className = "tutorial-action-callout";
          actionEl.textContent = `👉 ${step.actionHint}`;
          description.appendChild(actionEl);
        }
        const descEl = document.createElement("div");
        descEl.style.marginTop = "4px";
        descEl.textContent = step.description;
        description.appendChild(descEl);
        exitButton.textContent = "ガイドを終了して自由対戦へ";
      }

      // スポットライト強調とエリアピン表示
      if (!isComplete) {
        if (step.showPins) {
          attachAreaPin(".world-bar", "① フィールド・チャージ");
          attachAreaPin("#game-screen > .status-bar:nth-of-type(2)", "② 相手のHP・手札");
          attachAreaPin("#battle-arena", "③ 勝負結果・ログ");
          attachAreaPin("#game-screen > .status-bar:last-of-type", "④ 自分のHP・手札");
        }
        if (step.focusSelector) {
          const focusEl = document.querySelector(step.focusSelector);
          if (focusEl) focusEl.classList.add("tutorial-focus-area");
        }
      }

      previousButton.style.display = tutorialPractice.step > 0 ? "inline-block" : "none";
      continueButton.style.display = !isComplete && step.type === "notice" ? "inline-block" : "none";
      panel.style.display = "flex";
    }
    /*
     * 練習の次段階へ進み、段階ごとに必要なチャージやカードを準備します。
     * プレイヤーのカード選択・必要な勝敗・ボーナス選択などの達成条件は、
     * 行動処理側とこのステップ定義が照合します。
     */
    function advanceTutorialPracticeSequence() {
      const upcomingStep = TUTORIAL_PRACTICE_STEPS[tutorialPractice.step + 1];
      if (upcomingStep && upcomingStep.grantCard) {
        const result = addOrFuseCardToDeck(
          state.pDeck,
          state.pMaxHand,
          upcomingStep.grantCard,
          (text, color) => addLog(text, color)
        );
        if (result.action === "full") {
          showToast("練習用の伏せ札を手札に用意できませんでした。");
          return;
        }
      }
      tutorialPractice.step += 1;
      const nextStep = TUTORIAL_PRACTICE_STEPS[tutorialPractice.step];
      if (nextStep && Number.isFinite(nextStep.startCharge)) state.charge = nextStep.startCharge;
      if (nextStep && nextStep.type === "bonusChoice") state.bonusSlotsRemaining = 1;
      uiState.selectedOd = "none";
      saveTutorialPracticeCheckpoint();
      renderTutorialPracticeGuide();
    }

    function saveTutorialPracticeCheckpoint() {
      if (!tutorialPractice.active || !state.tutorialMode) return;
      tutorialPractice.snapshots[tutorialPractice.step] = {
        state: JSON.parse(JSON.stringify(state)),
        uiState: {
          setSecretMode: uiState.setSecretMode,
          selectedOd: uiState.selectedOd,
          dualTargets: [...uiState.dualTargets],
          forgeUsesLeft: uiState.forgeUsesLeft
        },
        battleLog: document.getElementById("battle-log").innerHTML,
        playerClash: document.getElementById("player-clash").textContent,
        cpuClash: document.getElementById("cpu-clash").textContent
      };
    }

    /*
     * ひとつ前の段階を始めた時点へ、ゲーム状態・表示ログ・画面表示をまとめて戻します。
     * 敗北ボーナスの段階では、復元後に選択モーダルも開き直します。
     */
    function rewindTutorialPracticeStep() {
      if (!tutorialPractice.active || !state.tutorialMode || tutorialPractice.step <= 0) return;
      const previousStep = tutorialPractice.step - 1;
      const checkpoint = tutorialPractice.snapshots[previousStep];
      if (!checkpoint) {
        showToast("前の対戦状況を復元できませんでした。");
        return;
      }

      if (uiState.hitstopTimer) clearTimeout(uiState.hitstopTimer);
      uiState.hitstopTimer = null;
      document.getElementById("game-screen").classList.remove("hitstop-freeze");
      if (envCutinTimer) clearTimeout(envCutinTimer);
      envCutinTimer = null;
      document.getElementById("env-cutin-banner").classList.remove("show");

      state = JSON.parse(JSON.stringify(checkpoint.state));
      uiState.setSecretMode = checkpoint.uiState.setSecretMode;
      uiState.selectedOd = checkpoint.uiState.selectedOd;
      uiState.dualTargets = [...checkpoint.uiState.dualTargets];
      uiState.forgeUsesLeft = checkpoint.uiState.forgeUsesLeft;
      uiState.afterForgeCallback = null;
      uiState.draftPool = [];
      uiState.draftSelected = [];
      uiState.draftOnComplete = null;
      tutorialPractice.step = previousStep;
      tutorialPractice.snapshots.length = previousStep + 1;

      const battleLog = document.getElementById("battle-log");
      battleLog.innerHTML = checkpoint.battleLog;
      battleLog.scrollTop = battleLog.scrollHeight;
      document.getElementById("player-clash").textContent = checkpoint.playerClash;
      document.getElementById("cpu-clash").textContent = checkpoint.cpuClash;
      ["bonus-modal", "discard-modal", "forge-modal", "draft-modal", "gameover-modal"].forEach(id => {
        document.getElementById(id).style.display = "none";
      });
      lastShownEnv = state.env;
      render();
      renderTutorialPracticeGuide();
      if (TUTORIAL_PRACTICE_STEPS[previousStep].type === "bonusChoice") openBonusModal();
    }

    function advanceTutorialPracticeStep() {
      if (!tutorialPractice.active || !state.tutorialMode) return;
      const step = TUTORIAL_PRACTICE_STEPS[tutorialPractice.step];
      if (!step || step.type !== "notice") return;
      advanceTutorialPracticeSequence();
      render();
    }

    // 練習内でCPUにも敗北ボーナスを受け取らせ、相手側の手札変化を表示するための補助処理です。
    function awardTutorialCpuBonus(name) {
      const result = addOrFuseCardToDeck(state.cDeck, state.cMaxHand, name, (text, color) => addLog(text, color));
      if (result.action === "full") {
        addLog("CPUの手札が上限のため、敗北ボーナスを追加できませんでした。", "#f87171");
        return;
      }
      addLog(`CPUが敗北ボーナス「${name}」を受け取りました。`, "#fbbf24");
    }

    function awardCpuDefeatBonus() {
      if (state.tutorialMode && tutorialPractice.active) return;

      const choiceCount = CHARACTERS[state.cCharKey].bonusChoices;
      const choices = [...CARD_POOL].sort(() => 0.5 - Math.random()).slice(0, choiceCount);
      const name = choices[Math.floor(Math.random() * choices.length)];
      const result = addOrFuseCardToDeck(state.cDeck, state.cMaxHand, name, null);

      if (result.action === "full") {
        const discardable = state.cDeck
          .map((card, index) => ({ card, index }))
          .filter(({ card }) => !BASIC_HANDS.includes(card.name));
        const candidates = discardable.length
          ? discardable
          : state.cDeck.map((card, index) => ({ card, index }));
        const discard = candidates.reduce((worst, candidate) =>
          getCpuPersonalityScore(candidate.card) < getCpuPersonalityScore(worst.card) ? candidate : worst
        );
        // const [removed] = state.cDeck.splice(discard.index, 1);
        // addOrFuseCardToDeck(state.cDeck, state.cMaxHand, name, (text, color) => addLog(text, color));
        // addLog(`CPUが敗北ボーナスで「${removed.name}」を「${name}」に入れ替えました。`, "#fbbf24");
        // return;
        state.cDeck.splice(discard.index, 1);
        addOrFuseCardToDeck(state.cDeck, state.cMaxHand, name, null);
      }
      // addLog(`CPUが敗北ボーナス「${name}」を受け取りました。`, "#fbbf24");
    }

    function finishTutorialPractice() {
      tutorialPractice.active = false;
      if (state) state.tutorialMode = false;
      document.getElementById("tutorial-coach").style.display = "none";
      render();
      document.getElementById("btn-back-title").focus();
    }

    /* --- ヘルプモーダル --- */
    function initHelpModal() {
      const helpModal = document.getElementById("help-modal");
      const cardsTab = document.querySelector('.help-tab-btn[data-tab="cards"]');
      if (cardsTab) cardsTab.textContent = `🃏 カード一覧（全${Object.keys(HAND_DATA).length}種）`;
      document.getElementById("btn-open-help").addEventListener("click", () => helpModal.style.display = "flex");
      document.getElementById("btn-close-help").addEventListener("click", () => helpModal.style.display = "none");
      helpModal.addEventListener("click", (e) => { if (e.target === helpModal) helpModal.style.display = "none"; });

      document.querySelectorAll(".help-tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".help-tab-btn").forEach(b => b.classList.remove("active"));
          document.querySelectorAll(".help-section").forEach(s => s.classList.remove("active"));
          btn.classList.add("active");
          document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
        });
      });

      document.querySelectorAll("#card-type-filters .filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#card-type-filters .filter-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          helpFilterType = btn.dataset.filter;
          renderHelpCards();
        });
      });

      document.getElementById("card-search-input").addEventListener("input", (e) => {
        helpSearchQuery = e.target.value.trim().toLowerCase();
        renderHelpCards();
      });

      renderHelpCards();
      renderHelpCharAndEnv();
    }

    /*
     * HAND_DATAをカード図鑑の表へ変換します。属性フィルターと検索語を適用してから行を生成し、
     * 説明の正本はカード定義に保つことでゲーム表示と図鑑の内容を同期させます。
     */
    function renderHelpCards() {
      const tbody = document.getElementById("help-card-tbody");
      tbody.innerHTML = "";
      const entries = Object.entries(HAND_DATA).sort(([a, da], [b, db]) => {
        const od = (TYPE_ORDER[da.type] || 99) - (TYPE_ORDER[db.type] || 99);
        if (od !== 0) return od;
        return (BASIC_HANDS.includes(a) ? 0 : 1) - (BASIC_HANDS.includes(b) ? 0 : 1);
      });
      entries.forEach(([name, data]) => {
        if (helpFilterType !== "all" && data.type !== helpFilterType) return;
        const lv2 = data.lv2Desc || "基本性能維持";
        const lv3 = data.lv3Desc || "Lv.2性能維持";
        const q = `${name} ${TYPE_JP[data.type]} ${data.desc} ${lv2} ${lv3}`.toLowerCase();
        if (helpSearchQuery && !q.includes(helpSearchQuery)) return;
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${data.icon} ${name}</strong>${data.isNew ? '<span class="new-badge" style="margin-left:5px;">NEW</span>' : ''}${data.stageEnv ? '<span class="stage-badge" style="margin-left:4px;">ステージ</span>' : ''}</td>
          <td><span class="badge-type b-${data.type}">${TYPE_JP[data.type]}</span></td>
          <td><span class="ct-pill">CT ${data.cooldown}T</span></td>
          <td>${data.desc}</td>
          <td><span class="lv2-text">${lv2}</span></td>
          <td><span class="lv3-text">${lv3}</span></td>
        `;
        tbody.appendChild(tr);
      });
    }

    // キャラクターと環境の図鑑も、専用の説明データから表行を生成します。
    function renderHelpCharAndEnv() {
      const ct = document.getElementById("help-char-tbody");
      ct.innerHTML = "";
      Object.values(CHARACTERS).forEach(c => {
        ct.innerHTML += `<tr><td><strong style="color:#fbbf24;">${c.name}</strong></td><td>${c.maxHand}枚</td><td>${c.bonusChoices}択</td><td>${c.desc}</td></tr>`;
      });
      const et = document.getElementById("help-env-tbody");
      et.innerHTML = "";
      Object.values(ENVIRONMENTS).forEach(e => {
        et.innerHTML += `<tr><td><strong>${e.name}</strong></td><td>${e.desc}</td><td><strong style="color:#6ee7b7;">${e.comboDesc}</strong></td></tr>`;
      });
    }

    /*
     * ===== バトルコアロジック =====
     */
    function lvBadgeHtml(lv, fuseBonus = 0) {
      let html = "";
      if (lv >= 3) html += '<span class="lv3-badge">Lv.3 覚醒</span>';
      else if (lv === 2) html += '<span class="lv-badge">Lv.2</span>';
      if (fuseBonus > 0) html += `<span class="fuse-badge">🧬+${fuseBonus}</span>`;
      return html;
    }

    function cardClassByLv(lv) {
      if (lv >= 3) return "lv3-card";
      if (lv === 2) return "lv2-card";
      return "";
    }

    // カードの現在レベルに対応する説明文を選び、手札表示とモーダルの表示を統一します。
    function cardActiveDesc(card) {
      const info = HAND_DATA[card.name];
      if (card.lv >= 3 && info.lv3Desc) return info.lv3Desc;
      if (card.lv >= 2 && info.lv2Desc) return info.lv2Desc;
      return info.desc;
    }

    function getCardPreviewOutcomes(card) {
      const selectedOd = uiState.selectedOd || "none";
      const odAvailable = selectedOd !== "none" && state.charge >= OD_META[selectedOd].cost;
      return BASIC_HANDS.map(opponentName => {
        const pDeck = state.pDeck.map(item => ({ ...item }));
        const cDeck = state.cDeck.map(item => ({ ...item }));
        const playerCard = { ...card, ct: 0 };
        const opponentCard = createCardObj(opponentName);
        const ctx = {
          pHp: state.pHp, cHp: state.cHp,
          pLock: odAvailable && selectedOd === "break_haste" ? null : state.pLock,
          cLock: state.cLock,
          pLastType: state.pLastType, cLastType: state.cLastType,
          pLastPower: state.pLastPower, cLastPower: state.cLastPower,
          pLastLost: state.pLastLost, cLastLost: state.cLastLost,
          pDualTargets: uiState.dualTargets,
          cDualTargets: ["rock", "scissors"],
          pFogShield: state.pFogShield, cFogShield: state.cFogShield,
          charge: odAvailable ? state.charge - OD_META[selectedOd].cost : state.charge,
          env: state.env,
          pCharKey: state.pCharKey, cCharKey: state.cCharKey,
          pOd: odAvailable ? selectedOd : "none", cOd: "none"
        };
        const envRef = { env: state.env };
        const result = evaluateClash(
          playerCard, opponentCard, ctx, true, envRef, pDeck, cDeck
        );
        const winnerText = result.winner === "player" ? "勝ち" :
          result.winner === "cpu" ? "負け" : "あいこ";
        const effects = [];
        if (result.cd > 0) effects.push(`相手に${result.cd}ダメ`);
        if (result.pd > 0) effects.push(`自分に${result.pd}ダメ`);
        if (result.pHeal > 0) effects.push(`自分を${result.pHeal}回復`);
        if (result.cHeal > 0) effects.push(`相手を${result.cHeal}回復`);
        if (result.chargeDelta > 0) effects.push(`チャージ+${result.chargeDelta}`);
        const text = `${winnerText}${effects.length ? `・${effects.join("、")}` : "・ダメージなし"}`;
        return { opponentName, text, combos: result.comboMsgs || [] };
      });
    }

    function showCardPreview(card, anchor) {
      if (!state || !state.pDeck || !HAND_DATA[card.name]) return;
      const preview = document.getElementById("card-preview");
      const info = HAND_DATA[card.name];
      if (!preview) return;
      const outcomes = getCardPreviewOutcomes(card);
      const dynamicBadges = getCardDynamicBadges(card, canPlayCard(card, state.pLock))
        .map(badge => badge.text);
      const combos = Array.from(new Set(outcomes.flatMap(outcome => outcome.combos)));
      const levelText = card.lv >= 3 ? `Lv.${card.lv} 覚醒` : `Lv.${card.lv}`;
      const outcomeHtml = outcomes.map(outcome =>
        `<li>相手が${outcome.opponentName}: ${outcome.text}</li>`
      ).join("");
      const comboHtml = combos.length ? combos.join(" / ") : "基本3すくみで確定するコンボなし";
      const cooldownText = `${cooldown(card, state.pCharKey)}ターン` +
        (card.ct > 0 ? `（現在CT ${card.ct}）` : "");
      const unavailableReason = getCardUnavailableReason(card, state.pLock);
      const unavailableText = unavailableReason
        ? `<div style="margin-top:5px;color:#fca5a5"><strong>現在使用不可:</strong> ${unavailableReason}</div>`
        : "";
      preview.innerHTML = `
        <strong>${info.icon} ${card.name} — ${levelText}</strong>
        <div>${cardActiveDesc(card)}</div>
        ${unavailableText}
        <div style="margin-top:7px"><strong>CT:</strong> ${cooldownText}</div>
        <div><strong>今の状態での目安:</strong><ul style="margin:3px 0 3px 18px;padding:0">${outcomeHtml}</ul></div>
        <div><strong>コンボ見込み:</strong> ${comboHtml}</div>
        ${dynamicBadges.length ? `<div style="margin-top:5px;color:#fde68a"><strong>発動条件:</strong> ${dynamicBadges.join("・")}</div>` : ""}
        <div style="margin-top:5px;color:#94a3b8">※相手が基本カードを出した場合の予測です。特殊カードや選択行動で結果は変わります。</div>
      `;
      preview.style.display = "block";
      preview.style.maxHeight = "65vh";
      preview.style.overflowY = "auto";
      const rect = anchor.getBoundingClientRect();
      const left = Math.min(Math.max(8, rect.left), window.innerWidth - Math.min(316, window.innerWidth - 16));
      const below = rect.bottom + 8;
      const top = below + 190 < window.innerHeight ? below : Math.max(8, rect.top - 210);
      preview.style.left = `${left}px`;
      preview.style.top = `${top}px`;
    }

    function hideCardPreview() {
      clearTimeout(cardPreviewTimer);
      const preview = document.getElementById("card-preview");
      if (preview) {
        preview.style.display = "none";
        preview.style.zIndex = "50";
      }
    }

    /*
     * カードを使った直後に設定するCTを計算します。
     * 基本CTへキャラクター特性、レベル別短縮、合成短縮を反映し、CTが負数にならないよう制限します。
     */
    function cooldown(card, charKey) {
      let cd = HAND_DATA[card.name].cooldown;
      if (charKey === "monk" && BASIC_HANDS.includes(card.name)) cd = 0;
      else {
        if (card.lv >= 2 && LV2_CD_REDUCED.includes(card.name)) cd = Math.max(1, cd - 1);
        if (card.lv >= 3 && (card.name === "カウンターチョキ" || card.name === "カウンターグー")) cd = Math.max(1, cd - 1);
      }
      if (card.fuseBonus > 0) {
        cd = Math.max(0, cd - card.fuseBonus);
      }
      return cd;
    }

    /*
     * CTと属性固定の両方を確認し、現在の状態でカードを出せるか判定します。
     * 固定を無視できるカードは例外として先に許可します。
     */
    function canPlayCard(card, lock) {
      if (card.ct > 0) return false;
      if (getFieldRuleRestriction(card)) return false;
      if (!lock) return true;
      if (card.name === "ブレイクパー" || card.name === "アンカー" || card.name === "デュアルブレイカー" ||
          card.name === "シールディクリー" || card.name === "イクリプスゲイト") return true;
      return HAND_DATA[card.name].type === lock;
    }

    function getFieldRuleRestriction(card, gameState = state) {
      const info = HAND_DATA[card.name];
      if (!info || !gameState) return "";
      const activeRules = normalizeFieldRules(gameState.fieldRules);
      const reasons = [];
      if (activeRules.includes("no_special") && info.type === "special") reasons.push("特殊カード禁止");
      if (activeRules.includes("rotating_ban") && gameState.bannedType === info.type) {
        reasons.push(`${TYPE_JP[info.type]}禁止ターン`);
      }
      if (activeRules.includes("high_ct_limit") && info.cooldown >= 3) reasons.push("基本CT3以上は禁止");
      return reasons.join("・");
    }

    function getCardUnavailableReason(card, lock) {
      if (card.ct > 0) return `CT ${card.ct}ターン`;
      const fieldRestriction = getFieldRuleRestriction(card);
      if (fieldRestriction) return fieldRestriction;
      if (!lock) return "";
      if (card.name === "ブレイクパー" || card.name === "アンカー" || card.name === "デュアルブレイカー" ||
          card.name === "シールディクリー" || card.name === "イクリプスゲイト") return "";
      return `${TYPE_JP[lock]}固定中`;
    }

    function getFieldRuleText(fieldRules = state.fieldRules, bannedType = state.bannedType) {
      const rules = normalizeFieldRules(fieldRules);
      if (!rules.length) return "追加効果なし";
      return rules.map(key => {
        const definition = FIELD_RULES[key];
        if (key === "rotating_ban" && bannedType && TYPE_JP[bannedType]) {
          return `${definition.rule}（現在: ${TYPE_JP[bannedType]}禁止）`;
        }
        return definition.rule;
      }).join(" / ");
    }

    function chooseBannedType(previousType = null) {
      const availableTypes = ALL_ATTR_KEYS.filter(type => type !== previousType);
      const pool = availableTypes.length ? availableTypes : ALL_ATTR_KEYS;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function advanceFieldRulesForNextTurn() {
      const logs = [];
      if (state.fieldRuleMode === "random" && (state.turn - 1) % 2 === 0 && state.turn > 1) {
        state.fieldRules = rotateRandomFieldRules(state.fieldRules);
        logs.push({
          text: `🎲 追加フィールド効果が変化！「${getFieldRuleText(state.fieldRules, null)}」`,
          color: "#c4b5fd"
        });
      }

      if (!normalizeFieldRules(state.fieldRules).includes("rotating_ban")) {
        state.bannedType = null;
      } else {
        state.bannedType = chooseBannedType(state.bannedType);
        logs.push({
          text: `🔒 フィールド効果: ${TYPE_JP[state.bannedType]}はこのターン使用禁止！`,
          color: "#c4b5fd"
        });
      }
      return logs;
    }

    const MULTI_FIELD_RULE_CHANCE = 0.18; // 低確率で複数（2つ）選ばれる確率（18%）
    const MAX_MULTI_FIELD_RULES = 2;

    function pickRandomDistinctRules(count) {
      const pool = [...FIELD_RULE_KEYS];
      const picked = [];
      const targetCount = Math.min(count, pool.length);

      for (let i = 0; i < targetCount; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        picked.push(pool[idx]);
        pool.splice(idx, 1);
      }
      return normalizeFieldRules(picked);
    }

    function rotateRandomFieldRules(currentRules = []) {
      const currentKey = JSON.stringify(normalizeFieldRules(currentRules));

      for (let attempt = 0; attempt < 12; attempt++) {
        let candidate;
        if (FIELD_RULE_KEYS.length >= 2 && Math.random() < MULTI_FIELD_RULE_CHANCE) {
          candidate = pickRandomDistinctRules(MAX_MULTI_FIELD_RULES);
        } else if (Math.random() < 0.2) {
          candidate = [];
        } else {
          candidate = pickRandomDistinctRules(1);
        }

        if (JSON.stringify(candidate) !== currentKey) {
          return candidate;
        }
      }

      const fallbackPool = FIELD_RULE_KEYS
        .map(rule => normalizeFieldRules([rule]))
        .filter(opt => JSON.stringify(opt) !== currentKey);

      return fallbackPool.length
        ? fallbackPool[Math.floor(Math.random() * fallbackPool.length)]
        : normalizeFieldRules(currentRules);
    }

    function getConfiguredFieldRuleText(value) {
      if (value === "random") return "ランダム変化（2ターンごと・低確率で複数抽選）";
      const rules = normalizeFieldRules(value);
      if (!rules.length) return "追加効果なし";
      return rules.map(key => `${FIELD_RULES[key].name}（${FIELD_RULES[key].rule}）`).join("＋");
    }

    function normalizeP2pBattleAction(action, deck, lock, secret, sideName, logFn) {
      const normalized = action && typeof action === "object"
        ? { ...action }
        : { mode: "pass", index: -1 };
      normalized.od = normalized.od || "none";
      let actionWarning = "";
      let invalidMoveReason = "";

      if (!Object.prototype.hasOwnProperty.call(OD_META, normalized.od) ||
          (hasFieldRule("no_tactics") && normalized.od !== "none")) {
        normalized.od = "none";
        actionWarning = "禁止されたオーバードライブ";
      }

      if (normalized.mode === "playHand" || normalized.mode === "setSecret") {
        const card = Number.isInteger(normalized.index) ? deck[normalized.index] : null;
        if (!card || !canPlayCard(card, lock) ||
            (normalized.mode === "setSecret" && (hasFieldRule("no_tactics") || secret))) {
          invalidMoveReason = "フィールド効果または現在の状態で使用できないカード";
        }
      } else if (normalized.mode === "playSecret") {
        if (!secret || hasFieldRule("no_tactics") || !canPlayCard(secret, lock)) {
          invalidMoveReason = "フィールド効果または現在の状態で起動できない伏せ札";
        }
      } else if (normalized.mode !== "pass") {
        invalidMoveReason = "不明な行動";
      }

      if (invalidMoveReason) {
        const fallbackCard = playable(deck, lock)[0];
        if (fallbackCard) {
          normalized.mode = "playHand";
          normalized.index = deck.indexOf(fallbackCard);
        } else if (secret && !hasFieldRule("no_tactics") && canPlayCard(secret, lock)) {
          normalized.mode = "playSecret";
          normalized.index = -1;
        } else {
          normalized.mode = "pass";
          normalized.index = -1;
        }
        normalized.od = "none";
        actionWarning = invalidMoveReason;
      }
      if (normalized.mode === "setSecret" || normalized.mode === "pass") normalized.od = "none";
      if (actionWarning) {
        logFn(`⚠️ ${sideName}の行動をフィールド効果に合わせて調整しました（${actionWarning}）。`, "#fbbf24");
      }
      return normalized;
    }

    function playable(deck, lock) {
      return deck.filter(c => canPlayCard(c, lock));
    }

    function getForcedPassDamage(card, charge, charKey, hp, od = "none", env = "normal") {
      const info = card && HAND_DATA[card.name];
      if (!info) return 0;
      let damage = Math.max(1, Number(info.damage) || 0);
      if (card.name === "ボム") damage = card.lv >= 3 ? 3 : (card.lv >= 2 ? 2 : 1);
      else if (card.name === "呪いの人形") damage = card.lv >= 3 ? 4 : (card.lv >= 2 ? 3 : 2);
      else if (card.name === "アンカー" || card.name === "ハンデスアイ") damage = card.lv >= 2 ? 2 : 1;
      else if (card.name === "カオスダイス") damage = card.lv >= 3 ? 4 : (card.lv >= 2 ? 3 : 2);
      else if (card.name === "デュアルブレイカー") damage = card.lv >= 3 ? 4 : (card.lv >= 2 ? 3 : 2);
      if (env === "heat" && info.type === "paper") damage += 1;
      if (env === "fog" && info.type === "scissors") damage += 1;
      if (env === "seal" && info.type === "rock") damage += 1;
      damage += Math.max(0, Number(charge) || 0);
      if (charKey === "berserker" && hp <= 2) damage += 1;
      if (od === "overkill") damage += 2;
      return damage;
    }

    /*
     * ターンタイマーの表示・interval・期限をまとめて解除します。
     * ターン終了や入力待ちでない場面に古いタイマーが残り、自動行動するのを防ぎます。
     */
    function clearP2pTurnTimer() {
      if (p2pTurnTimerInterval !== null) {
        clearInterval(p2pTurnTimerInterval);
        p2pTurnTimerInterval = null;
      }
      p2pTurnDeadline = 0;
      p2pTurnTimerTurn = null;
      const timer = document.getElementById("p2p-turn-timer");
      timer.style.display = "none";
      timer.classList.remove("urgent");
      updateP2pRulesSummary();
    }

    function submitP2pTimeoutAction(turn) {
      if (!p2p.active || state.turn !== turn || state.isInputLocked || p2p.myMove !== null || p2p.resolving) return;
      const available = playable(state.pDeck, state.pLock);
      let action;
      if (available.length) {
        const card = available[Math.floor(Math.random() * available.length)];
        action = { mode: "playHand", index: state.pDeck.indexOf(card) };
      } else if (state.pSecret && !hasFieldRule("no_tactics") &&
                 canPlayCard(state.pSecret, state.pLock)) {
        action = { mode: "playSecret" };
      } else {
        action = { mode: "pass" };
      }
      uiState.selectedOd = "none";
      addLog("⏱️ 制限時間切れのため、行動を自動選択しました。", "#fbbf24");
      submitAction(action);
    }

    /*
     * 現在のプレイヤーがオンライン対戦で入力可能な場合だけタイマーを動かします。
     * モーダル表示中、行動送信済み、相手待ち、無制限設定では停止し、
     * 期限到達時はそのターンの未使用行動としてカード/伏せ札/パスを自動送信します。
     */
    function syncP2pTurnTimer(reset = false) {
      const timer = document.getElementById("p2p-turn-timer");
      const bonusModal = document.getElementById("bonus-modal");
      const draftModal = document.getElementById("draft-modal");
      const isBlocked = !p2p.active || state.difficulty !== "p2p" ||
        !Number.isFinite(state.turnTimeLimit) || state.turnTimeLimit <= 0 ||
        state.isInputLocked || p2p.myMove !== null || p2p.resolving ||
        bonusModal.style.display === "flex" || draftModal.style.display === "flex";
      if (isBlocked) {
        clearP2pTurnTimer();
        return;
      }
      if (reset || p2pTurnTimerTurn !== state.turn || p2pTurnDeadline === 0) {
        p2pTurnTimerTurn = state.turn;
        p2pTurnDeadline = Date.now() + state.turnTimeLimit * 1000;
      }
      timer.style.display = "inline-block";

      const update = () => {
        const remainingMs = Math.max(0, p2pTurnDeadline - Date.now());
        const seconds = Math.ceil(remainingMs / 1000);
        timer.textContent = `⏱️ 残り ${seconds} 秒`;
        timer.classList.toggle("urgent", seconds <= 5);
        updateP2pRulesSummary();
        if (seconds > 0) return;
        clearInterval(p2pTurnTimerInterval);
        p2pTurnTimerInterval = null;
        const expiredTurn = p2pTurnTimerTurn;
        window.setTimeout(() => submitP2pTimeoutAction(expiredTurn), 0);
      };

      if (p2pTurnTimerInterval !== null) clearInterval(p2pTurnTimerInterval);
      update();
      if (p2pTurnDeadline > Date.now()) {
        p2pTurnTimerInterval = setInterval(update, 250);
      }
    }

    function addLog(text, color = "#f1f5f9") {
      const box = document.getElementById("battle-log");
      const div = document.createElement("div");
      div.className = "log-entry";
      div.style.color = color;
      div.textContent = text;
      box.appendChild(div);
      box.scrollTop = box.scrollHeight;
      appendToLogModal(div);
    }

    function pickRandom(items) {
      return items[Math.floor(Math.random() * items.length)];
    }

    function resolveRandomSetting(value, options) {
      return value === "random" ? pickRandom(options) : value;
    }

    /*
     * 新しいCPU戦または練習戦の開始点です。
     * UI/戦術の一時状態をリセットし、設定値を具体化してstateを作成してから、
     * キャラクター・デッキ・画面を初期化します。練習戦では通常設定を固定値で上書きします。
     */
    function startGame(difficulty, tutorialMode = false) {
      if (!tutorialMode && config.initialHandMode === "select" && !isValidCustomHand()) {
        alert("初期手札を選択する前に、事前手札を編成してください。");
        return;
      }
      clearP2pTurnTimer();
      tutorialPractice = { active: tutorialMode, step: 0, snapshots: [] };
      p2p.active = false;
      updateChatUiAvailability();
      resetLocalTacticalState();
      document.getElementById("p2p-room-badge").style.display = "none";
      document.getElementById("p2p-status-banner").style.display = "none";
      document.getElementById("btn-reconnect").style.display = "none";
      document.getElementById("rematch-settings-modal").style.display = "none";
      document.getElementById("rematch-confirm-modal").style.display = "none";
      document.getElementById("btn-rematch").style.display = "none";
      document.getElementById("self-name-label").textContent = "🧑 あなた";
      document.getElementById("opp-name-label").textContent = "🤖 CPU";

      const pCharKey = tutorialMode ? "guardian" : resolveRandomSetting(config.char, Object.keys(CHARACTERS));
      const pChar = CHARACTERS[pCharKey];
      const charKeys = Object.keys(CHARACTERS);
      const cKey = tutorialMode ? "guardian" : resolveRandomSetting(config.cpuChar, charKeys);
      const cChar = CHARACTERS[cKey];
      const envMode = tutorialMode ? "normal" : config.envMode;
      const env = tutorialMode ? "normal" : resolveRandomSetting(config.envMode, ENV_KEYS);
      const fieldRules = tutorialMode ? [] : resolveFieldRules(config.fieldRules);
      const maxHp = tutorialMode ? 10 : resolveRandomSetting(config.maxHp, [3, 5, 8, 10]);
      const maxTurns = tutorialMode ? 0 : resolveRandomSetting(config.maxTurns, [0, 10, 15, 20]);
      const draftMode = tutorialMode ? "off" : resolveRandomSetting(config.draftMode, ["off", "on"]);

      state = {
        difficulty,
        pCharKey,
        cCharKey: cKey,
        pMaxHp: maxHp + pChar.hpMod,
        cMaxHp: maxHp + cChar.hpMod,
        pMaxHand: pChar.maxHand,
        cMaxHand: cChar.maxHand,
        pHp: maxHp + pChar.hpMod,
        cHp: maxHp + cChar.hpMod,
        pDeck: applyCustomHandIfSelected(
          tutorialMode ? "normal" : config.initialHandMode,
          () => initialDeck(pCharKey, tutorialMode ? "normal" : config.initialHandMode)
        ),
        cDeck: applyCustomHandIfSelected(
          tutorialMode ? "normal" : config.initialHandMode,
          () => initialDeck(
            cKey,
            tutorialMode || config.initialHandMode === "select" ? "normal" : config.initialHandMode
          )
        ),
        pSecret: null,
        cSecret: null,
        pFogShield: 0,
        cFogShield: 0,
        pLock: null,
        cLock: null,
        pLastType: null,
        cLastType: null,
        pLastPower: 0,
        cLastPower: 0,
        pLastLost: false,
        cLastLost: false,
        turn: 1,
        charge: 0,
        envMode,
        env,
        fieldRules,
        fieldRuleMode: tutorialMode ? "fixed" : config.fieldRules,
        bannedType: fieldRules.includes("rotating_ban") ? chooseBannedType() : null,
        maxTurns,
        tutorialMode,
        draftMode,
        pending: null,
        isInputLocked: false,
        pRevealTurns: 0,
        cRevealTurns: 0
      };

      if (state.draftMode === "on") {
        const cpuDraftPool = Object.keys(HAND_DATA).filter(n => !BASIC_HANDS.includes(n)).sort(() => 0.5 - Math.random()).slice(0, 2);
        cpuDraftPool.forEach(n => {
          const ex = state.cDeck.find(c => c.name === n);
          if (ex) fuseIntoExistingCard(ex);
          else if (state.cDeck.length < state.cMaxHand) state.cDeck.push(createCardObj(n, 1, 0, 0));
        });
      }

      document.getElementById("player-char-tag").textContent = pChar.name;
      document.getElementById("cpu-char-tag").textContent = cChar.name;
      document.getElementById("start-screen").style.display = "none";
      document.getElementById("game-screen").style.display = "flex";
      setCustomHandControlsVisible(false);
      document.getElementById("game-screen").classList.toggle("tutorial-practice-match", tutorialMode);
      document.getElementById("btn-open-tutorial").style.display = "none";
      ["bonus-modal", "discard-modal", "forge-modal", "draft-modal", "gameover-modal"].forEach(id => document.getElementById(id).style.display = "none");
      clearBattleLog();
      document.getElementById("p2p-chat-log").innerHTML = "";
      document.getElementById("player-clash").textContent = "あなた: ？";
      document.getElementById("cpu-clash").textContent = "CPU: ？";
      addLog(`=== バトル開始！あなた:${pChar.name} vs CPU:${cChar.name} ===`);
      if (state.fieldRules.length) addLog(`🧩 追加フィールド効果: ${getFieldRuleText(state.fieldRules, state.bannedType)}`, "#c4b5fd");
      render();
      syncEnvironmentVisuals(true, "初期フィールド！");
      renderTutorialPracticeGuide();

      if (state.draftMode === "on") {
        openInitialDraft(state.pDeck, state.pMaxHand, () => {
          state.isInputLocked = false;
          render();
        });
      }
    }

    function setCustomHandControlsVisible(visible) {
      const controls = document.querySelector(".custom-hand-controls");
      if (controls) controls.style.display = visible ? "" : "none";
    }

    function resetToTitle() {
      document.getElementById("game-screen").style.display = "none";
      document.getElementById("btn-p2p-rules").style.display = "none";
      document.getElementById("p2p-rules-modal").style.display = "none";
      document.getElementById("game-screen").classList.remove("tutorial-practice-match");
      ["bonus-modal", "discard-modal", "forge-modal", "draft-modal", "gameover-modal"].forEach(id => document.getElementById(id).style.display = "none");
      document.getElementById("start-screen").style.display = "";
      setCustomHandControlsVisible(true);
      document.getElementById("btn-open-tutorial").style.display = "";
      tutorialPractice = { active: false, step: 0, snapshots: [] };
      if (state) state.tutorialMode = false;
      document.getElementById("tutorial-coach").style.display = "none";
    }

    function beatsBasic(typeA, typeB) {
      return (typeA === "rock" && typeB === "scissors") ||
             (typeA === "scissors" && typeB === "paper") ||
             (typeA === "paper" && typeB === "rock");
    }

    function getHandPower(card) {
      const info = HAND_DATA[card.name];
      if (card.name === "グー") return card.lv >= 3 ? 3 : (card.lv >= 2 ? 2 : info.power);
      if (card.name === "チョキ" && card.lv >= 3) return 2;
      if (card.name === "パー" && card.lv >= 3) return 2;
      if (card.name === "パワーグー" && card.lv >= 3) return 3;
      if (card.name === "トライデントロック") return card.lv >= 3 ? 4 : (card.lv >= 2 ? 3 : info.power);
      if (card.name === "アイギスガード") return card.lv >= 3 ? 5 : (card.lv >= 2 ? 4 : info.power);
      return info.power;
    }

    function resolveTargetStageEnv(stageEnvSpec, currentEnv) {
      if (!stageEnvSpec) return currentEnv;
      if (stageEnvSpec === "random_other") {
        const pool = ENV_KEYS.filter(k => k !== currentEnv);
        return pool[Math.floor(Math.random() * pool.length)] || currentEnv;
      }
      return stageEnvSpec;
    }

    /*
     * 特定カードが起こすフィールド変更と、変更に付随するHP/CT/固定解除などをresへ積みます。
     * envRefは同じターン中に更新後の環境を後続効果へ渡す参照用オブジェクトです。
     * isWinTriggerにより、使用時に起きる効果と勝利した場合だけ起きる効果を区別します。
     */
    function applyStageCardEffect(card, isPlayer, selfDeck, oppDeck, res, envRef, isWinTrigger = false) {
      const info = HAND_DATA[card.name];
      if (!info || !info.stageEnv) return false;
      if (Boolean(info.stageOnWin) !== Boolean(isWinTrigger)) return false;

      const who = isPlayer ? "あなた" : "相手";
      const addWinBonus = amount => {
        if (isPlayer) res.pBonusDmg += amount;
        else res.cBonusDmg += amount;
      };
      const nextEnv = resolveTargetStageEnv(info.stageEnv, envRef.env);
      envRef.env = nextEnv;
      const envName = ENVIRONMENTS[nextEnv].name;
      const parts = [`${who}の「${card.name}」で「${envName}」に変更！`];

      if (card.name === "マグマパンチ") {
        if (card.lv >= 3) {
          addWinBonus(2);
          oppDeck.forEach(c => { c.ct += 1; });
          parts.push("勝利ダメ+2＆相手全体CT+1！");
        } else if (card.lv >= 2) {
          addWinBonus(1);
          parts.push("勝利ダメ+1！");
        }
      } else if (card.name === "ゲイルスラッシュ") {
        if (card.lv >= 2) {
          selfDeck.forEach(c => { if (c !== card && c.ct > 0) c.ct = Math.max(0, c.ct - 1); });
          parts.push("他手札CT-1！");
        }
        if (card.lv >= 3) {
          addWinBonus(1);
          parts.push("勝利ダメ+1！");
        }
      } else if (card.name === "フォグカーテン") {
        const shield = card.lv >= 3 ? 2 : (card.lv >= 2 ? 1 : 0);
        if (shield > 0) {
          if (isPlayer) res.pFogShield += shield; else res.cFogShield += shield;
          parts.push(`被ダメ${shield}軽減！`);
        }
        if (card.lv >= 3) {
          addWinBonus(1);
          parts.push("勝利ダメ+1！");
        }
      } else if (card.name === "ソーラーフレア") {
        if (card.lv >= 2) {
          selfDeck.forEach(c => { if (c.ct > 0) c.ct = Math.max(0, c.ct - 1); });
          parts.push("全手札CT-1！");
        }
        if (card.lv >= 3) {
          oppDeck.forEach(c => { c.ct += 1; });
          parts.push("相手全体CT+1！");
        }
      } else if (card.name === "ストームボルテックス") {
        selfDeck.forEach(c => { if (c.ct > 0) c.ct = Math.max(0, c.ct - 1); });
        if (card.lv >= 3) {
          oppDeck.forEach(c => { c.ct += 2; });
          parts.push("自軍CT短縮＆相手全体CT+2！");
        } else if (card.lv >= 2) {
          oppDeck.forEach(c => { c.ct += 1; });
          parts.push("自軍CT-1＆相手全体CT+1！");
        } else {
          parts.push("自分手札CT-1！");
        }
      } else if (card.name === "ミストヴェール") {
        const shield = card.lv >= 3 ? 2 : 1;
        if (isPlayer) res.pFogShield += shield; else res.cFogShield += shield;
        parts.push(`被ダメ${shield}軽減！`);
        if (card.lv >= 2) {
          const chg = card.lv >= 3 ? 2 : 1;
          res.chargeDelta += chg;
          parts.push(`チャージ+${chg}！`);
        }
      } else if (card.name === "シールディクリー") {
        if (isPlayer) res.clearPLock = true; else res.clearCLock = true;
        parts.push("行動固定を解除！");
        if (card.lv >= 2) {
          const heal = card.lv >= 3 ? 2 : 1;
          if (isPlayer) res.pHeal += heal; else res.cHeal += heal;
          parts.push(`HP+${heal}回復！`);
        }
        if (card.lv >= 3) {
          addWinBonus(1);
          parts.push("勝利ダメ+1！");
        }
      } else if (card.name === "シャッフルプリズム") {
        if (card.lv >= 2) {
          const chg = card.lv >= 3 ? 0 : 1;
          if (chg > 0) { res.chargeDelta += chg; parts.push(`チャージ+${chg}！`); }
        }
        if (card.lv >= 3) {
          selfDeck.forEach(c => { if (c !== card && c.ct > 0) c.ct = Math.max(0, c.ct - 1); });
          parts.push("他手札CT-1！");
        }
      } else if (card.name === "イクリプスゲイト") {
        res.clearPLock = true;
        res.clearCLock = true;
        parts.push("双方の行動固定を解除！");
        if (card.lv >= 3) {
          if (isPlayer) res.pHeal += 1; else res.cHeal += 1;
          parts.push("HP+1回復！");
        }
      } else if (card.name === "ミラージュフィールド") {
        if (card.lv >= 2) {
          const addCt = card.lv >= 3 ? 2 : 1;
          oppDeck.forEach(c => { c.ct += addCt; });
          parts.push(`相手全体CT+${addCt}！`);
        } else if (oppDeck.length > 0) {
          const target = oppDeck[Math.floor(Math.random() * oppDeck.length)];
          target.ct += 1;
          parts.push(`相手の「${target.name}」のCT+1！`);
        }
      }

      const combined = parts.join(" ");
      res.stageMsg = res.stageMsg ? `${res.stageMsg} / ${combined}` : combined;
      return true;
    }

    /*
     * 現在の環境と出されたカード属性の組み合わせを調べ、ダメージ・CT・チャージ等をresへ加算します。
     * 勝敗判定の結果そのものを書き換える関数ではなく、成立したコンボの追加効果を適用します。
     */
    function applyEnvComboSynergy(pc, cc, outcome, activeEnv, res, selfDeck, oppDeck, isSim) {
      if (isSim) return;
      const pInfo = HAND_DATA[pc.name];
      const cInfo = HAND_DATA[cc.name];
      const combos = [];

      if (activeEnv === "heat") {
        if (pInfo.type === "paper") {
          res.pd += 1;
          res.cd += 1;
          combos.push("♨️灼熱×パー系「水蒸気爆発」で双方に1ダメージ！");
        }
        if (cInfo.type === "paper") {
          res.pd += 1;
          res.cd += 1;
          combos.push("♨️相手の灼熱×パー系「水蒸気爆発」で双方に1ダメージ！");
        }
      }

      if (activeEnv === "haste") {
        if (pInfo.type === "special") {
          res.chargeDelta += 1;
          combos.push("⚡加速×特殊系コンボでチャージ+1！");
        }
        if (cInfo.type === "special") {
          res.chargeDelta += 1;
          combos.push("⚡相手の加速×特殊系コンボでチャージ+1！");
        }
      }

      if (activeEnv === "fog") {
        if (outcome === "pWin" && pInfo.type === "scissors") {
          res.cd += 1;
          combos.push("🌫️濃霧×チョキ系「奇襲」で追加1ダメージ！");
        }
        if (outcome === "cWin" && cInfo.type === "scissors") {
          res.pd += 1;
          combos.push("🌫️相手の濃霧×チョキ系「奇襲」で追加1ダメージ！");
        }
      }

      if (activeEnv === "seal") {
        if (outcome === "pWin" && pInfo.type === "rock") {
          res.cd += 1;
          combos.push("⚖️封印×グー系コンボで追加1ダメージ！");
        }
        if (outcome === "cWin" && cInfo.type === "rock") {
          res.pd += 1;
          combos.push("⚖️相手の封印×グー系コンボで追加1ダメージ！");
        }
      }

      if (activeEnv === "normal" && selfDeck) {
        if (pInfo.type === "special") {
          const candidates = selfDeck.filter(c => c !== pc && c.ct > 0).sort((a, b) => b.ct - a.ct);
          if (candidates.length > 0) {
            candidates[0].ct = Math.max(0, candidates[0].ct - 1);
            combos.push(`☀️平穏×特殊系コンボで「${candidates[0].name}」のCT-1！`);
          }
        }
        if (cInfo.type === "special" && oppDeck) {
          const candidates = oppDeck.filter(c => c !== cc && c.ct > 0).sort((a, b) => b.ct - a.ct);
          if (candidates.length > 0) {
            candidates[0].ct = Math.max(0, candidates[0].ct - 1);
            combos.push(`☀️相手の平穏×特殊系コンボで「${candidates[0].name}」のCT-1！`);
          }
        }
      }

      if (combos.length > 0) {
        res.comboMsgs = combos;
      }
    }

    function resolveNewTacticalOutcome(attCard, defCard, ctx, isPlayerSide) {
      const dInfo = HAND_DATA[defCard.name];
      const dPower = getHandPower(defCard);
      const lastOppType = isPlayerSide ? ctx.cLastType : ctx.pLastType;
      const selfLastLost = isPlayerSide ? ctx.pLastLost : ctx.cLastLost;
      const dualTargets = isPlayerSide ? (ctx.pDualTargets || ["rock", "scissors"]) : (ctx.cDualTargets || ["rock", "scissors"]);

      if (attCard.name === "トライデントロック") {
        if (dInfo.type === "scissors" || dInfo.type === "paper" || (attCard.lv >= 3 && dInfo.type === "special")) {
          return { decided: true, outcome: "win", reason: `🔱トライデントロックが${TYPE_JP[dInfo.type]}を制圧！` };
        }
        if (dInfo.type === "rock" || dPower >= 3) {
          return { decided: true, outcome: "lose", reason: `⚠️トライデントロックは${dInfo.type === "rock" ? "グー系" : `攻${dPower}の重装手`}に押し負けた！` };
        }
        return { decided: true, outcome: "draw", reason: "トライデントロックがあいこ！" };
      }

      if (attCard.name === "デュアルブレイカー") {
        if (dualTargets.includes(dInfo.type)) {
          return { decided: true, outcome: "win", reason: `⚔️デュアルブレイカーが指定属性[${TYPE_JP[dInfo.type]}]に命中！` };
        }
        return { decided: true, outcome: "draw_charge", reason: `⚔️デュアルブレイカーは指定外[${TYPE_JP[dInfo.type]}]のためあいこ（追加チャージ+1）！` };
      }

      if (attCard.name === "シザースエッジ") {
        if (dInfo.type === "paper" || (attCard.lv >= 2 && dInfo.type === "special")) {
          return { decided: true, outcome: "win", reason: `🗡️シザースエッジが${TYPE_JP[dInfo.type]}を斬断！` };
        }
        if (dInfo.type === "rock" || dPower >= 3 || dInfo.type === "special") {
          return { decided: true, outcome: "lose", reason: `⚠️シザースエッジは${dInfo.type === "rock" ? "グー系" : `攻${dPower}の重装手`}に弾かれた！` };
        }
        if (dInfo.type === "scissors") {
          const ownPower = getHandPower(attCard);
          if (ownPower > dPower) return { decided: true, outcome: "win", reason: "🗡️シザースエッジがパワー差で勝利！" };
          if (ownPower < dPower) return { decided: true, outcome: "lose", reason: "⚠️シザースエッジがパワー差で敗北！" };
        }
        return { decided: true, outcome: "draw", reason: "シザースエッジがあいこ！" };
      }

      if (attCard.name === "バブルリバース") {
        if (attCard.lv >= 2 && selfLastLost) {
          if (dInfo.type === "rock" || dInfo.type === "scissors") {
            return { decided: true, outcome: "win", reason: `🫧直前敗北のリバース発動！${TYPE_JP[dInfo.type]}を逆転撃破！` };
          }
          if (dInfo.type === "paper") {
            return { decided: true, outcome: "draw", reason: "🫧バブルリバース同士・パー系であいこ！" };
          }
          return { decided: true, outcome: "lose", reason: "🫧バブルリバースが特殊手に敗北！" };
        }
        return { decided: false };
      }

      if (attCard.name === "ミラーウォール") {
        const matchPrevType = Boolean(lastOppType && dInfo.type === lastOppType);
        const matchHighPower = dPower >= 2;
        const matches = attCard.lv >= 2 ? matchPrevType && matchHighPower : matchPrevType || matchHighPower;
        if (matches) {
          const matchedText = matchPrevType && matchHighPower
            ? `相手直前[${TYPE_JP[lastOppType]}]＆攻${dPower}一致`
            : (matchPrevType ? `相手直前属性[${TYPE_JP[lastOppType]}]一致` : `相手手パワー${dPower}≥2一致`);
          return { decided: true, outcome: "win", reason: `🪞ミラーウォール反射勝利（${matchedText}）！` };
        }
        return { decided: true, outcome: "lose", reason: "🪞ミラーウォールの反射条件に一致せず敗北！" };
      }

      if (attCard.name === "アイギスガード") {
        const ownPower = getHandPower(attCard);
        if (dInfo.type === "scissors" || dPower < ownPower) {
          return { decided: true, outcome: "win", reason: `🛡️アイギスガードが${dInfo.type === "scissors" ? "チョキ系" : `攻${dPower}手`}を重装制圧！` };
        }
        if (dPower > ownPower) {
          return { decided: true, outcome: "lose", reason: `⚠️アイギスガードは攻${dPower}の超重装手に突破された！` };
        }
        return { decided: true, outcome: "draw", reason: `🛡️パワー${ownPower}同士が激突しあいこ！` };
      }

      return { decided: false };
    }

    /*
     * 1ターンに選ばれた2枚と、その時点の状況ctxから勝敗・ダメージ・回復・チャージ・追加効果を算出します。
     * 戻り値resは解決結果であり、実際のHP減算やターン進行は呼び出し側が担当します。
     * isSim=trueはCPUが候補カードを比較する評価用呼び出しで、一部のターン確定処理を抑制します。
     * 特殊カード、属性相性、環境コンボ、レベル、キャラクター、ODの順に条件を評価します。
     */
 function evaluateClash(pc, cc, ctx, isSim, envRef, selfDeck, oppDeck) {
      const pInfo = HAND_DATA[pc.name];
      const cInfo = HAND_DATA[cc.name];
      const res = {
        winner: "draw", pd: 0, cd: 0, pHeal: 0, cHeal: 0,
        pFogShield: 0, cFogShield: 0, pBonusDmg: 0, cBonusDmg: 0,
        clearPLock: false, clearCLock: false,
        chargeDelta: 0, resetCharge: false,
        nextPLock: null, nextCLock: null,
        pEffect: null, cEffect: null,
        pRevealTurns: 0, cRevealTurns: 0,
        pHandesEye: pc.name === "ハンデスアイ", cHandesEye: cc.name === "ハンデスアイ",
        pHandesEyeLevel: pc.name === "ハンデスアイ" ? pc.lv : 0,
        cHandesEyeLevel: cc.name === "ハンデスアイ" ? cc.lv : 0,
        stageMsg: "", comboMsgs: [], msg: "あいこ！"
      };

      const pOdOverkill = !isSim && ctx.pOd === "overkill";
      const cOdOverkill = !isSim && ctx.cOd === "overkill";

      if (ctx.env === "seal") {
        let sealOutcome = "draw";
        if (pInfo.type === cInfo.type) {
          if (getHandPower(pc) > getHandPower(cc)) sealOutcome = "pWin";
          else if (getHandPower(cc) > getHandPower(pc)) sealOutcome = "cWin";
        } else if (beatsBasic(pInfo.type, cInfo.type)) {
          sealOutcome = "pWin";
        } else {
          sealOutcome = "cWin";
        }

        if (sealOutcome === "pWin") {
          res.winner = "player";
          res.cd = Math.max(1, pInfo.damage) + ctx.charge + (ctx.pCharKey === "berserker" && ctx.pHp <= 2 ? 1 : 0) + (pOdOverkill ? 2 : 0);
          res.resetCharge = true;
          applyEnvComboSynergy(pc, cc, "pWin", "seal", res, selfDeck, oppDeck, isSim);
          res.msg = `封印下であなたの勝ち（${res.cd}ダメ）！`;
        } else if (sealOutcome === "cWin") {
          res.winner = "cpu";
          res.pd = Math.max(1, cInfo.damage) + ctx.charge + (ctx.cCharKey === "berserker" && ctx.cHp <= 2 ? 1 : 0) + (cOdOverkill ? 2 : 0);
          res.resetCharge = true;
          applyEnvComboSynergy(pc, cc, "cWin", "seal", res, selfDeck, oppDeck, isSim);
          res.msg = `封印下でCPUの勝ち（${res.pd}ダメ）！`;
        } else {
          res.chargeDelta = 1 + (ctx.pCharKey === "charger" || ctx.cCharKey === "charger" ? 1 : 0);
          applyEnvComboSynergy(pc, cc, "draw", "seal", res, selfDeck, oppDeck, isSim);
          res.msg = "封印下であいこ！";
        }
        return res;
      }

      if (pc.name === "アンカー" || cc.name === "アンカー") {
        if (pc.name === "アンカー" && cc.name === "アンカー") {
          res.pd = 1; res.cd = 1; res.msg = "アンカー同士が激突！双方1ダメージ！"; return res;
        }
        if (pc.name === "アンカー") {
          const base = pc.lv >= 3 ? 3 : (pc.lv >= 2 ? 2 : 1);
          res.winner = "player"; res.cd = base + ctx.charge + (pOdOverkill ? 2 : 0); res.resetCharge = true;
          res.msg = `アンカー発動！相手の特殊効果を無効化し${res.cd}ダメージ！`; return res;
        } else {
          const base = cc.lv >= 3 ? 3 : (cc.lv >= 2 ? 2 : 1);
          res.winner = "cpu"; res.pd = base + ctx.charge + (cOdOverkill ? 2 : 0); res.resetCharge = true;
          res.msg = `CPUのアンカー発動！特殊効果を無効化され${res.pd}ダメージ！`; return res;
        }
      }

      if (!isSim && envRef && selfDeck && oppDeck) {
        if (pInfo.stageEnv && !pInfo.stageOnWin) applyStageCardEffect(pc, true, selfDeck, oppDeck, res, envRef, false);
        if (cInfo.stageEnv && !cInfo.stageOnWin) applyStageCardEffect(cc, false, oppDeck, selfDeck, res, envRef, false);
      }
      const activeEnv = envRef ? envRef.env : ctx.env;

      let effP = pc, effC = cc;
      if (pc.name === "ファントム" && cc.name === "ファントム") {
        res.chargeDelta = 1; res.msg = "ファントム同士であいこ！"; return res;
      }
      if (pc.name === "ファントム") {
        const lvBoost = pc.lv >= 3 ? 1 : 0;
        effP = { name: cc.name, lv: pc.lv >= 2 ? Math.max(2, cc.lv) : cc.lv, ct: pc.ct, _phantom: true, _phantomBonus: lvBoost };
      }
      if (cc.name === "ファントム") {
        const lvBoost = cc.lv >= 3 ? 1 : 0;
        effC = { name: pc.name, lv: cc.lv >= 2 ? Math.max(2, pc.lv) : cc.lv, ct: cc.ct, _phantom: true, _phantomBonus: lvBoost };
      }

      const ePInfo = HAND_DATA[effP.name];
      const eCInfo = HAND_DATA[effC.name];

      if (effP.name === "ミラー" || effC.name === "ミラー") {
        if (effP.name === "ミラー") res.chargeDelta += effP.lv >= 3 ? 2 : (effP.lv >= 2 ? 1 : 0);
        if (effC.name === "ミラー") res.chargeDelta += effC.lv >= 3 ? 2 : (effC.lv >= 2 ? 1 : 0);
        if (res.chargeDelta === 0) res.chargeDelta = 1;
        applyEnvComboSynergy(pc, cc, "draw", activeEnv, res, selfDeck, oppDeck, isSim);
        res.msg = "ミラー効果で強制あいこ！"; return res;
      }

      if (effP.name === "バリア" || effP.name === "イージス" || effC.name === "バリア" || effC.name === "イージス") {
        if (effP.name === "バリア" || effP.name === "イージス") {
          if (effP.lv >= 3) res.pHeal += 2;
          else if (effP.lv >= 2) res.pHeal += 1;
          if (effP.name === "イージス") res.nextCLock = ["rock", "scissors", "paper"][Math.floor(Math.random() * 3)];
        }
        if (effC.name === "バリア" || effC.name === "イージス") {
          if (effC.lv >= 3) res.cHeal += 2;
          else if (effC.lv >= 2) res.cHeal += 1;
          if (effC.name === "イージス") res.nextPLock = ["rock", "scissors", "paper"][Math.floor(Math.random() * 3)];
        }
        if (pOdOverkill) {
          res.winner = "player"; res.cd = 2 + ctx.charge; res.resetCharge = true;
          applyEnvComboSynergy(pc, cc, "pWin", activeEnv, res, selfDeck, oppDeck, isSim);
          res.msg = `💥 オーバーキル貫通！防御結界を破り${res.cd}ダメージ！`; return res;
        }
        if (cOdOverkill) {
          res.winner = "cpu"; res.pd = 2 + ctx.charge; res.resetCharge = true;
          applyEnvComboSynergy(pc, cc, "cWin", activeEnv, res, selfDeck, oppDeck, isSim);
          res.msg = `💥 相手のオーバーキル貫通！${res.pd}ダメージ！`; return res;
        }
        applyEnvComboSynergy(pc, cc, "draw", activeEnv, res, selfDeck, oppDeck, isSim);
        res.msg = "防御結界によりダメージ0（あいこ扱い）！"; return res;
      }

      if (effP.name === "ボム" || effC.name === "ボム") {
        if (effP.name === "ボム" && effC.name === "ボム") { res.pd = 1; res.cd = 1; res.msg = "ボム同士が爆発！双方1ダメージ！"; return res; }
        if (effP.name === "ボム") {
          const bDmg = effP.lv >= 3 ? 3 : (effP.lv >= 2 ? 2 : 1);
          res.winner = "player"; res.cd = bDmg + ctx.charge + (pOdOverkill ? 2 : 0); res.pd = 1; res.resetCharge = true;
          applyEnvComboSynergy(pc, cc, "pWin", activeEnv, res, selfDeck, oppDeck, isSim);
          res.msg = `ボム炸裂！相手${res.cd}ダメ・自分1ダメ！`; return res;
        } else {
          const bDmg = effC.lv >= 3 ? 3 : (effC.lv >= 2 ? 2 : 1);
          res.winner = "cpu"; res.pd = bDmg + ctx.charge + (cOdOverkill ? 2 : 0); res.cd = 1; res.resetCharge = true;
          applyEnvComboSynergy(pc, cc, "cWin", activeEnv, res, selfDeck, oppDeck, isSim);
          res.msg = `CPUのボム炸裂！あなた${res.pd}ダメ・相手1ダメ！`; return res;
        }
      }

      if (effP.name === "呪いの人形" || effC.name === "呪いの人形") {
        if (effP.name === "呪いの人形") {
          const dDmg = effP.lv >= 3 ? 4 : (effP.lv >= 2 ? 3 : 2);
          res.winner = "player"; res.cd = dDmg + ctx.charge + (pOdOverkill ? 2 : 0); res.pd = 1; res.resetCharge = true;
          applyEnvComboSynergy(pc, cc, "pWin", activeEnv, res, selfDeck, oppDeck, isSim);
          res.msg = `呪いの人形発動！相手${res.cd}ダメ・自分1ダメ！`; return res;
        } else {
          const dDmg = effC.lv >= 3 ? 4 : (effC.lv >= 2 ? 3 : 2);
          res.winner = "cpu"; res.pd = dDmg + ctx.charge + (cOdOverkill ? 2 : 0); res.cd = 1; res.resetCharge = true;
          applyEnvComboSynergy(pc, cc, "cWin", activeEnv, res, selfDeck, oppDeck, isSim);
          res.msg = `CPUの呪いの人形発動！あなた${res.pd}ダメ・相手1ダメ！`; return res;
        }
      }

      if (effP.name === "カオスダイス" || effC.name === "カオスダイス") {
        if (effP.name === "カオスダイス") {
          const threshold = effP.lv >= 3 ? 0.75 : (effP.lv >= 2 ? 0.65 : 0.5);
          const winDmg = effP.lv >= 3 ? 4 : (effP.lv >= 2 ? 3 : 2);
          if ((isSim ? threshold : Math.random()) < threshold) {
            res.winner = "player"; res.cd = winDmg + ctx.charge + (pOdOverkill ? 2 : 0); res.resetCharge = true;
            applyEnvComboSynergy(pc, cc, "pWin", activeEnv, res, selfDeck, oppDeck, isSim);
            res.msg = `カオスダイス大当たり！相手に${res.cd}ダメージ！`;
          } else {
            res.winner = "cpu"; res.pd = 1;
            applyEnvComboSynergy(pc, cc, "cWin", activeEnv, res, selfDeck, oppDeck, isSim);
            res.msg = "カオスダイス失敗…自分に1ダメージ！";
          }
          return res;
        } else {
          const threshold = effC.lv >= 3 ? 0.75 : (effC.lv >= 2 ? 0.65 : 0.5);
          const winDmg = effC.lv >= 3 ? 4 : (effC.lv >= 2 ? 3 : 2);
          if ((isSim ? threshold : Math.random()) < threshold) {
            res.winner = "cpu"; res.pd = winDmg + ctx.charge + (cOdOverkill ? 2 : 0); res.resetCharge = true;
            applyEnvComboSynergy(pc, cc, "cWin", activeEnv, res, selfDeck, oppDeck, isSim);
            res.msg = `CPUのカオスダイス大当たり！あなたに${res.pd}ダメージ！`;
          } else {
            res.winner = "player"; res.cd = 1;
            applyEnvComboSynergy(pc, cc, "pWin", activeEnv, res, selfDeck, oppDeck, isSim);
            res.msg = "CPUのカオスダイス失敗！相手に1ダメージ！";
          }
          return res;
        }
      }

      if (effP.name === "スカウトアイ" || effC.name === "スカウトアイ") {
        if (effP.name === "スカウトアイ") {
          const turns = effP.lv >= 3 ? 99 : (effP.lv >= 2 ? 3 : 2);
          res.pRevealTurns = Math.max(res.pRevealTurns, turns);
          res.pEffect = { type: effP.lv >= 2 ? "freeze" : "scoutFreeze", amount: effP.lv >= 3 ? 2 : 1 };
        }
        if (effC.name === "スカウトアイ") {
          const turns = effC.lv >= 3 ? 99 : (effC.lv >= 2 ? 3 : 2);
          res.cRevealTurns = Math.max(res.cRevealTurns, turns);
          res.cEffect = { type: effC.lv >= 2 ? "freeze" : "scoutFreeze", amount: effC.lv >= 3 ? 2 : 1 };
        }
        if (effP.name === "スカウトアイ" && effC.name === "スカウトアイ") {
          res.chargeDelta += 1;
          res.msg = "👁️ スカウトアイ同士が交錯しあいこ！";
          return res;
        }
      }

      if (effP.name === "ファントムシーフ" || effC.name === "ファントムシーフ") {
        if (effP.name === "ファントムシーフ") {
          res.pEffect = { type: "thief", steal: effP.lv >= 3, addCt: effP.lv === 2 ? 1 : 0 };
        }
        if (effC.name === "ファントムシーフ") {
          res.cEffect = { type: "thief", steal: effC.lv >= 3, addCt: effC.lv === 2 ? 1 : 0 };
        }
      }

      if (effP.name === "クロックグー") res.pEffect = { type: "clock", amount: effP.lv >= 2 ? 2 : 1 };
      else if (effP.name === "フリーズパー") res.pEffect = { type: "freeze", amount: effP.lv >= 2 ? 2 : 1 };

      if (effC.name === "クロックグー") res.cEffect = { type: "clock", amount: effC.lv >= 2 ? 2 : 1 };
      else if (effC.name === "フリーズパー") res.cEffect = { type: "freeze", amount: effC.lv >= 2 ? 2 : 1 };

      if (effP.name === "ハンデスアイ") {
        res.pHandesEye = true;
        res.pHandesEyeLevel = effP.lv;
      }
      if (effC.name === "ハンデスアイ") {
        res.cHandesEye = true;
        res.cHandesEyeLevel = effC.lv;
      }

      let outcome = "draw";
      let customReason = "";
      let dualExtraCharge = 0;

      const pTac = resolveNewTacticalOutcome(effP, effC, ctx, true);
      const cTac = resolveNewTacticalOutcome(effC, effP, ctx, false);

      if (pTac.decided && cTac.decided) {
        if (pTac.outcome === "win" && cTac.outcome !== "win") {
          outcome = "pWin"; customReason = pTac.reason;
        } else if (cTac.outcome === "win" && pTac.outcome !== "win") {
          outcome = "cWin"; customReason = cTac.reason;
        } else if (pTac.outcome === "draw_charge" || cTac.outcome === "draw_charge") {
          outcome = "draw";
          dualExtraCharge += 1;
          customReason = pTac.outcome === "draw_charge" ? pTac.reason : cTac.reason;
        } else {
          outcome = "draw"; customReason = pTac.reason || cTac.reason;
        }
      } else if (pTac.decided) {
        if (pTac.outcome === "win") { outcome = "pWin"; customReason = pTac.reason; }
        else if (pTac.outcome === "lose") { outcome = "cWin"; customReason = pTac.reason; }
        else if (pTac.outcome === "draw_charge") { outcome = "draw"; dualExtraCharge += 1; customReason = pTac.reason; }
        else { outcome = "draw"; customReason = pTac.reason; }
      } else if (cTac.decided) {
        if (cTac.outcome === "win") { outcome = "cWin"; customReason = cTac.reason; }
        else if (cTac.outcome === "lose") { outcome = "pWin"; customReason = cTac.reason; }
        else if (cTac.outcome === "draw_charge") { outcome = "draw"; dualExtraCharge += 1; customReason = cTac.reason; }
        else { outcome = "draw"; customReason = cTac.reason; }
      } else {
        if (ePInfo.type === eCInfo.type) {
          if (getHandPower(effP) > getHandPower(effC)) outcome = "pWin";
          else if (getHandPower(effC) > getHandPower(effP)) outcome = "cWin";
        } else if (beatsBasic(ePInfo.type, eCInfo.type)) {
          outcome = "pWin";
        } else {
          outcome = "cWin";
        }
      }

      if (outcome === "draw") {
        res.winner = "draw";
        res.chargeDelta += dualExtraCharge + 1 + (ctx.pCharKey === "charger" || ctx.cCharKey === "charger" ? 1 : 0);
        applyEnvComboSynergy(pc, cc, "draw", activeEnv, res, selfDeck, oppDeck, isSim);
        res.msg = customReason ? `${customReason}（チャージ:${ctx.charge + res.chargeDelta}）` : `あいこ！（チャージ:${ctx.charge + res.chargeDelta}）`;
        return res;
      }

      if (outcome === "pWin") {
        res.winner = "player";
        if (!isSim && envRef && selfDeck && oppDeck && ePInfo.stageEnv && ePInfo.stageOnWin) {
          applyStageCardEffect(effP, true, selfDeck, oppDeck, res, envRef, true);
        }
        const postWinEnv = envRef ? envRef.env : activeEnv;

        let dmg = ePInfo.damage;
        if (effP.name === "グー" && effP.lv >= 3) dmg += 1;
        if (effP.name === "パー" && effP.lv >= 3) dmg += 1;

        if (effP.name === "パワーグー" && effP.lv >= 2) dmg += 1;
        if (effP.name === "スタングー" && effP.lv >= 3) dmg += 1;
        if (effP.name === "トライデントロック") {
          dmg = effP.lv >= 3 ? 3 : (effP.lv >= 2 ? 2 : 1);
          if (effP.lv >= 3) res.pEffect = { type: "freeze", amount: 1 };
        }
        if (effP.name === "デュアルブレイカー") {
          dmg = effP.lv >= 3 ? 4 : (effP.lv >= 2 ? 3 : 2);
          res.clearPLock = true;
          if (effP.lv >= 3) res.pEffect = { type: "freeze", amount: 1 };
        }
        if (effP.name === "シザースエッジ") {
          dmg = effP.lv >= 3 ? 3 : (effP.lv >= 2 ? 2 : 1);
          if (effP.lv >= 3) res.pEffect = { type: "freeze", amount: 1 };
        }
        if (effP.name === "バブルリバース") {
          dmg = effP.lv >= 3 ? 3 : (effP.lv >= 2 ? 2 : 1);
          if (effP.lv >= 2) res.pHeal += 1;
        }
        if (effP.name === "ミラーウォール") {
          dmg = effP.lv >= 3 ? 3 : (effP.lv >= 2 ? 2 : 1);
          if (effP.lv >= 3) res.pEffect = { type: "freeze", amount: 1 };
        }
        if (effP.name === "アイギスガード") {
          dmg = effP.lv >= 3 ? 3 : 2;
          if (effP.lv >= 3) res.pEffect = { type: "freeze", amount: 1 };
        }

        if (effP.name === "マグネットチョキ") {
          res.nextCLock = "scissors";
          if (effP.lv >= 2) dmg = Math.max(dmg, 2);
        }
        if (effP.name === "ウェーブパー") {
          res.nextCLock = "paper";
          if (effP.lv >= 2) dmg = Math.max(dmg, 2);
        }
        if (effP.name === "ブレイクパー" && ctx.cLock) {
          dmg += effP.lv >= 3 ? 3 : (effP.lv >= 2 ? 2 : 1);
        }
        if (effP.name === "アサシンチョキ") {
          if (effP.lv >= 3 && ctx.cHp >= ctx.pHp) dmg += 3;
          else if (effP.lv >= 2 && ctx.cHp >= ctx.pHp) dmg += 2;
          else if (effP.lv < 2 && ctx.cHp > ctx.pHp) dmg += 1;
        }
        if (effP.name === "ジャミングロック") {
          res.pEffect = { type: "jamming", all: effP.lv >= 2, amount: effP.lv >= 3 ? 2 : 1 };
          if (effP.lv >= 2) dmg += 1;
        }
        if (effP.name === "ソーラーフレア") dmg += effP.lv >= 3 ? 2 : 1;
        if (effP.name === "シャッフルプリズム") dmg += effP.lv;
        if (effP.name === "イクリプスゲイト") dmg += effP.lv >= 3 ? 2 : (effP.lv >= 2 ? 1 : 0);
        if (effP.name === "ミラージュフィールド" && effP.lv >= 3) dmg += 1;
        if (effP.name === "ヒールパー" && effP.lv >= 3) dmg += 1;
        if (effP.name === "ドレイングー" && effP.lv >= 3) dmg += 1;
        if (effP.name === "フリーズパー" && effP.lv >= 3) dmg += 1;
        if (effP.name === "トゲパー" && effP.lv >= 3) dmg += 1;
        if (effP.name === "クロックグー" && effP.lv >= 3) dmg += 1;
        if (effP.name === "スティールチョキ" && effP.lv >= 3) dmg += 1;

        dmg += res.pBonusDmg;
        if (postWinEnv === "heat" && ePInfo.type === "rock") dmg += 1;
        if (ctx.pCharKey === "berserker" && ctx.pHp <= 2) dmg += 1;
        if (pc._phantom && pc.lv >= 2) dmg += 1 + (pc._phantomBonus || 0);
        if (pOdOverkill) dmg += 2;

        dmg += ctx.charge;
        res.resetCharge = true;
        res.cd = dmg;

        if (effP.name === "パー" && effP.lv >= 2) res.pHeal += 1;
        if (effP.name === "チョキ" && effP.lv >= 2) res.chargeDelta += 1;
        if (effP.name === "ガードグー" && effP.lv >= 2) res.pHeal += 1;
        if (effP.name === "ドレイングー") res.pHeal += effP.lv >= 2 ? 2 : 1;
        if (effP.name === "ヒールパー") res.pHeal += effP.lv >= 2 ? 2 : 1;
        if (effP.name === "ドレインパー") res.pHeal += Math.min(effP.lv >= 3 ? 4 : (effP.lv >= 2 ? 3 : 2), Math.ceil(dmg / 2));
        if (pc._phantom && pc.lv >= 2 && res.pHeal > 0) res.pHeal += 1 + (pc._phantomBonus || 0);

        if (effP.name === "グー" && effP.lv >= 2) {
          res.pEffect = { type: "freeze", amount: 1 };
        }
        if (effP.name === "チョキ" && effP.lv >= 2) {
          res.pEffect = { type: "clock", amount: 1 };
        }
        if (effP.name === "リセットチョキ") {
          res.pEffect = { type: "reset" };
          if (effP.lv >= 3) res.cd += 2;
          else if (effP.lv >= 2) res.cd += 1;
        }
        if (effP.name === "スタングー") {
          res.pEffect = effP.lv >= 2
            ? { type: "freeze", amount: effP.lv >= 3 ? 2 : 1 }
            : { type: "targetFreeze", target: cc, amount: 1 };
        }
        if (effP.name === "スティールチョキ") { res.pEffect = { type: "steal", amount: effP.lv >= 2 ? 3 : 2 }; }
        if (effP.name === "ミラージュチョキ") { res.pEffect = { type: "mirage", count: effP.lv >= 3 ? 2 : 1 }; }
        if ((effP.name === "マグネットチョキ" || effP.name === "ウェーブパー") && effP.lv >= 3) {
          res.pEffect = { type: "freeze", amount: 1 };
        }

        if (effP.name === "パー" && effP.lv >= 2) res.pd = Math.max(0, res.pd - 1);
        if (effC.name === "トゲパー") res.pd += effC.lv >= 2 ? 2 : 1;
        if (effC.name === "カウンターグー" && ePInfo.type === "paper") {
          res.pd += effC.lv >= 3 ? 4 : (effC.lv >= 2 ? 3 : 2);
        }
        if (effC.name === "カウンターチョキ" && ePInfo.type === "rock") {
          res.pd += effC.lv >= 3 ? 4 : (effC.lv >= 2 ? 3 : 2);
        }
        applyEnvComboSynergy(pc, cc, "pWin", postWinEnv, res, selfDeck, oppDeck, isSim);
        if (effP.name === "アイギスガード" && effP.lv >= 2) res.pd = Math.max(0, res.pd - 1);
        if (effC.name === "アイギスガード" && effC.lv >= 2) res.cd = Math.max(0, res.cd - 1);
        if (effP.name === "ガードグー") res.pd = Math.max(0, res.pd - (effP.lv >= 3 ? 2 : 1));

        if (!isSim && ctx.cFogShield > 0) {
          const fRed = Math.min(ctx.cFogShield, res.cd);
          res.cd = Math.max(0, res.cd - fRed);
          res.cFogShield = Math.max(0, ctx.cFogShield - fRed);
        }
        if (pOdOverkill) res.pd = 0;

        res.msg = customReason ? `${customReason} あなたの勝ち！（${res.cd}ダメージ）` : `あなたの勝ち！（${res.cd}ダメージ）`;
        return res;
      } else {
        res.winner = "cpu";
        if (!isSim && envRef && selfDeck && oppDeck && eCInfo.stageEnv && eCInfo.stageOnWin) {
          applyStageCardEffect(effC, false, oppDeck, selfDeck, res, envRef, true);
        }
        const postWinEnv = envRef ? envRef.env : activeEnv;

        let dmg = eCInfo.damage;
        if (effC.name === "グー" && effC.lv >= 3) dmg += 1;
        if (effC.name === "パー" && effC.lv >= 3) dmg += 1;
        if (effC.name === "パワーグー" && effC.lv >= 2) dmg += 1;
        if (effC.name === "スタングー" && effC.lv >= 3) dmg += 1;
        if (effC.name === "トライデントロック") {
          dmg = effC.lv >= 3 ? 3 : (effC.lv >= 2 ? 2 : 1);
          if (effC.lv >= 3) res.cEffect = { type: "freeze", amount: 1 };
        }
        if (effC.name === "デュアルブレイカー") {
          dmg = effC.lv >= 3 ? 4 : (effC.lv >= 2 ? 3 : 2);
          res.clearCLock = true;
          if (effC.lv >= 3) res.cEffect = { type: "freeze", amount: 1 };
        }
        if (effC.name === "シザースエッジ") {
          dmg = effC.lv >= 3 ? 3 : (effC.lv >= 2 ? 2 : 1);
          if (effC.lv >= 3) res.cEffect = { type: "freeze", amount: 1 };
        }
        if (effC.name === "バブルリバース") {
          dmg = effC.lv >= 3 ? 3 : (effC.lv >= 2 ? 2 : 1);
          if (effC.lv >= 2) res.cHeal += 1;
        }
        if (effC.name === "ミラーウォール") {
          dmg = effC.lv >= 3 ? 3 : (effC.lv >= 2 ? 2 : 1);
          if (effC.lv >= 3) res.cEffect = { type: "freeze", amount: 1 };
        }
        if (effC.name === "アイギスガード") {
          dmg = effC.lv >= 3 ? 3 : 2;
          if (effC.lv >= 3) res.cEffect = { type: "freeze", amount: 1 };
        }

        if (effC.name === "マグネットチョキ") {
          res.nextPLock = "scissors";
          if (effC.lv >= 2) dmg = Math.max(dmg, 2);
        }
        if (effC.name === "ウェーブパー") {
          res.nextPLock = "paper";
          if (effC.lv >= 2) dmg = Math.max(dmg, 2);
        }
        if (effC.name === "ブレイクパー" && ctx.pLock) {
          dmg += effC.lv >= 3 ? 3 : (effC.lv >= 2 ? 2 : 1);
        }
        if (effC.name === "アサシンチョキ") {
          if (effC.lv >= 3 && ctx.pHp >= ctx.cHp) dmg += 3;
          else if (effC.lv >= 2 && ctx.pHp >= ctx.cHp) dmg += 2;
          else if (effC.lv < 2 && ctx.pHp > ctx.cHp) dmg += 1;
        }
        if (effC.name === "ジャミングロック") {
          res.cEffect = { type: "jamming", all: effC.lv >= 2, amount: effC.lv >= 3 ? 2 : 1 };
          if (effC.lv >= 2) dmg += 1;
        }
        if (effC.name === "ソーラーフレア") dmg += effC.lv >= 3 ? 2 : 1;
        if (effC.name === "シャッフルプリズム") dmg += effC.lv;
        if (effC.name === "イクリプスゲイト") dmg += effC.lv >= 3 ? 2 : (effC.lv >= 2 ? 1 : 0);
        if (effC.name === "ミラージュフィールド" && effC.lv >= 3) dmg += 1;
        if (effC.name === "ヒールパー" && effC.lv >= 3) dmg += 1;
        if (effC.name === "ドレイングー" && effC.lv >= 3) dmg += 1;
        if (effC.name === "フリーズパー" && effC.lv >= 3) dmg += 1;
        if (effC.name === "トゲパー" && effC.lv >= 3) dmg += 1;
        if (effC.name === "クロックグー" && effC.lv >= 3) dmg += 1;
        if (effC.name === "スティールチョキ" && effC.lv >= 3) dmg += 1;

        dmg += res.cBonusDmg;
        if (postWinEnv === "heat" && eCInfo.type === "rock") dmg += 1;
        if (ctx.cCharKey === "berserker" && ctx.cHp <= 2) dmg += 1;
        if (cc._phantom && cc.lv >= 2) dmg += 1 + (cc._phantomBonus || 0);
        if (cOdOverkill) dmg += 2;

        dmg += ctx.charge;
        res.resetCharge = true;
        res.pd = dmg;

        if (effC.name === "パー" && effC.lv >= 2) res.cHeal += 1;
        if (effC.name === "ガードグー" && effC.lv >= 2) res.cHeal += 1;
        if (effC.name === "ドレイングー") res.cHeal += effC.lv >= 2 ? 2 : 1;
        if (effC.name === "ヒールパー") res.cHeal += effC.lv >= 2 ? 2 : 1;
        if (effC.name === "ドレインパー") res.cHeal += Math.min(effC.lv >= 3 ? 4 : (effC.lv >= 2 ? 3 : 2), Math.ceil(dmg / 2));
        if (cc._phantom && cc.lv >= 2 && res.cHeal > 0) res.cHeal += 1 + (cc._phantomBonus || 0);

        if (effC.name === "グー" && effC.lv >= 2) {
          res.cEffect = { type: "freeze", amount: 1 };
        }
        if (effC.name === "チョキ" && effC.lv >= 2) {
          res.cEffect = { type: "clock", amount: 1 };
          res.chargeDelta += 1;
        }
        if (effC.name === "リセットチョキ") {
          res.cEffect = { type: "reset" };
          if (effC.lv >= 3) res.pd += 2;
          else if (effC.lv >= 2) res.pd += 1;
        }
        if (effC.name === "スタングー") {
          res.cEffect = effC.lv >= 2
            ? { type: "freeze", amount: effC.lv >= 3 ? 2 : 1 }
            : { type: "targetFreeze", target: pc, amount: 1 };
        }
        if (effC.name === "スティールチョキ") { res.cEffect = { type: "steal", amount: effC.lv >= 2 ? 3 : 2 }; }
        if (effC.name === "ミラージュチョキ") { res.cEffect = { type: "mirage", count: effC.lv >= 3 ? 2 : 1 }; }
        if ((effC.name === "マグネットチョキ" || effC.name === "ウェーブパー") && effC.lv >= 3) {
          res.cEffect = { type: "freeze", amount: 1 };
        }

        if (effP.name === "トゲパー") res.cd += effP.lv >= 2 ? 2 : 1;
        if (effP.name === "カウンターグー" && eCInfo.type === "paper") {
          res.cd += effP.lv >= 3 ? 4 : (effP.lv >= 2 ? 3 : 2);
        }
        if (effP.name === "カウンターチョキ" && eCInfo.type === "rock") {
          res.cd += effP.lv >= 3 ? 4 : (effP.lv >= 2 ? 3 : 2);
        }
        applyEnvComboSynergy(pc, cc, "cWin", postWinEnv, res, selfDeck, oppDeck, isSim);
        if (effC.name === "パー" && effC.lv >= 2) res.cd = Math.max(0, res.cd - 1);
        if (effP.name === "アイギスガード" && effP.lv >= 2) res.pd = Math.max(0, res.pd - 1);
        if (effC.name === "アイギスガード" && effC.lv >= 2) res.cd = Math.max(0, res.cd - 1);
        if (effP.name === "ガードグー") res.pd = Math.max(0, res.pd - (effP.lv >= 3 ? 2 : 1));

        if (!isSim && ctx.pFogShield > 0) {
          const fRed = Math.min(ctx.pFogShield, res.pd);
          res.pd = Math.max(0, res.pd - fRed);
          res.pFogShield = Math.max(0, ctx.pFogShield - fRed);
        }
        if (cOdOverkill) res.cd = 0;

        res.msg = customReason ? `${customReason} CPUの勝ち！（${res.pd}ダメージ）` : `CPUの勝ち！（${res.pd}ダメージ）`;
        return res;
      }
    }

    function buildDamageBreakdown(pc, cc, ctx, res, finalEnv, playerName, opponentName) {
      const lines = [];
      const attacks = [];
      if (res.winner === "player" && res.cd > 0) {
        attacks.push({
          card: pc, damage: res.cd, attacker: playerName, defender: opponentName,
          isPlayer: true
        });
      } else if (res.winner === "cpu" && res.pd > 0) {
        attacks.push({
          card: cc, damage: res.pd, attacker: opponentName, defender: playerName,
          isPlayer: false
        });
      }

      attacks.forEach(({ card, damage, attacker, defender, isPlayer }) => {
        const info = HAND_DATA[card.name];
        const parts = [];
        if (BASIC_HANDS.includes(card.name)) {
          parts.push("基本1");
          let explained = 1;
          if (finalEnv === "heat" && info.type === "rock") {
            parts.push("灼熱+1");
            explained += 1;
          }
          const bonus = isPlayer ? res.pBonusDmg : res.cBonusDmg;
          if (bonus > 0) {
            parts.push(`条件・コンボ+${bonus}`);
            explained += bonus;
          }
          if (res.resetCharge && ctx.charge > 0) {
            parts.push(`チャージ+${ctx.charge}`);
            explained += ctx.charge;
          }
          const charKey = isPlayer ? ctx.pCharKey : ctx.cCharKey;
          const hp = isPlayer ? ctx.pHp : ctx.cHp;
          if (charKey === "berserker" && hp <= 2) {
            parts.push("バーサーカー+1");
            explained += 1;
          }
          const od = isPlayer ? ctx.pOd : ctx.cOd;
          if (od === "overkill") {
            parts.push("OD+2");
            explained += 2;
          }
          const unexplained = damage - explained;
          if (unexplained > 0) parts.push(`カード効果・補正+${unexplained}`);
          else if (unexplained < 0) parts.push(`防御・軽減${unexplained}`);
        } else {
          parts.push(`カード固有効果 ${damage}`);
        }
        lines.push(`${attacker} → ${defender}: ${parts.join(" + ")} = ${damage}ダメ`);
      });

      if (res.pd > 0 && res.winner !== "cpu") {
        lines.push(`${playerName}への反動・特殊ダメージ: ${res.pd}ダメ`);
      }
      if (res.cd > 0 && res.winner !== "player") {
        lines.push(`${opponentName}への反動・特殊ダメージ: ${res.cd}ダメ`);
      }
      if (res.stageMsg) lines.push(`環境効果: ${res.stageMsg}`);
      if (res.comboMsgs && res.comboMsgs.length) {
        lines.push(`発動: ${res.comboMsgs.join(" / ")}`);
      }
      if (ctx.pSecretUsed) lines.push(`${playerName}の伏せ札「${pc.name}」が起動`);
      if (ctx.cSecretUsed) lines.push(`${opponentName}の伏せ札「${cc.name}」が起動`);
      if (ctx.pOd && ctx.pOd !== "none") lines.push(`${playerName}: ${OD_META[ctx.pOd]?.label || ctx.pOd} を使用`);
      if (ctx.cOd && ctx.cOd !== "none") lines.push(`${opponentName}: ${OD_META[ctx.cOd]?.label || ctx.cOd} を使用`);
      const effectSummary = effect => {
        if (!effect) return "";
        switch (effect.type) {
          case "clock": return `自分のカードCT-${effect.amount}`;
          case "freeze": return `相手のカードCT+${effect.amount}`;
          case "scoutFreeze": return `看破＋相手の最高CT+${effect.amount}`;
          case "targetFreeze": return `相手の使用カードCT+${effect.amount}`;
          case "reset": return "自分のカードCTを0に";
          case "mirage": return `自分のカード${effect.count || 1}枚のCTを0に`;
          case "steal": return `相手のカードCT+${effect.amount}`;
          case "magma": return effect.all ? "相手全カードCT+1" : "相手カード1枚CT+1";
          case "jamming": return effect.all
            ? `相手のCT中カード全体CT+${effect.amount}`
            : `相手のCT中カード1枚CT+${effect.amount}`;
          case "thief": return effect.steal ? "相手のカードを奪取" : "相手のカードをコピー";
          default: return "";
        }
      };
      const pEffectSummary = effectSummary(res.pEffect);
      const cEffectSummary = effectSummary(res.cEffect);
      if (pEffectSummary) lines.push(`${playerName}の追加効果: ${pEffectSummary}`);
      if (cEffectSummary) lines.push(`${opponentName}の追加効果: ${cEffectSummary}`);
      if (res.pHeal > 0) lines.push(`${playerName}がHPを${res.pHeal}回復`);
      if (res.cHeal > 0) lines.push(`${opponentName}がHPを${res.cHeal}回復`);
      if (res.msg && (!BASIC_HANDS.includes(pc.name) || !BASIC_HANDS.includes(cc.name))) {
        lines.push(`効果詳細: ${res.msg}`);
      }
      if (!lines.length && (res.pHeal > 0 || res.cHeal > 0)) {
        lines.push("ダメージなし（回復効果が発動）");
      }
      return lines.join("\n");
    }

    function buildDamageCalculationLog(breakdown, playerDamageTaken, opponentDamageTaken, playerName, opponentName) {
      if (breakdown) return `🧮 ダメージ計算\n${breakdown}`;
      const lines = [];
      if (playerDamageTaken > 0) lines.push(`${opponentName} → ${playerName}: ${playerDamageTaken}ダメージ`);
      if (opponentDamageTaken > 0) lines.push(`${playerName} → ${opponentName}: ${opponentDamageTaken}ダメージ`);
      if (!lines.length) lines.push("双方0ダメージ（あいこ・効果なし）");
      return `🧮 ダメージ計算\n${lines.join("\n")}`;
    }

    /*
     * evaluateClashが返した付随効果(凍結・CT操作・コピーなど)を実際のカード状態へ反映します。
     * 勝敗・ダメージ計算と分けることで、通常戦とP2P戦が同じ付随効果処理を利用できます。
     */
    function applySideEffect(effect, selfDeck, oppDeck, selfCard, isPlayer, logFn) {
      if (!effect) return;
      const log = logFn || ((t, c) => addLog(t, c));
      const who = isPlayer ? "あなた" : "CPU";
      const source = selfCard ? `「${selfCard.name}」Lv.${selfCard.lv}` : "カード";
      if (effect.type === "clock") {
        selfDeck.forEach(c => { if (c !== selfCard && c.ct > 0) c.ct = Math.max(0, c.ct - effect.amount); });
        log(`⏰ ${who}の${source}効果で他カードのCT-${effect.amount}！`, "#38bdf8");
      } else if (effect.type === "freeze") {
        oppDeck.forEach(c => { c.ct += effect.amount; });
        log(`❄️ ${who}の${source}効果で相手全体のCT+${effect.amount}！`, "#38bdf8");
      } else if (effect.type === "targetFreeze") {
        if (effect.target && oppDeck.includes(effect.target)) effect.target.ct += effect.amount;
        log(`💫 ${who}の${source}効果で相手の出した手のCT+${effect.amount}！`, "#38bdf8");
      } else if (effect.type === "reset") {
        selfDeck.forEach(c => { c.ct = 0; });
        log(`✨ ${who}の${source}効果で自分の全カードCTが0に！`, "#38bdf8");
      } else if (effect.type === "mirage") {
        const count = effect.count || 1;
        const cooling = selfDeck.filter(c => c !== selfCard && c.ct > 0);
        for (let i = 0; i < count && cooling.length > 0; i++) {
          const idx = Math.floor(Math.random() * cooling.length);
          const target = cooling.splice(idx, 1)[0];
          target.ct = 0;
          log(`🌀 ${who}の${source}効果で「${target.name}」のCTが0に！`, "#38bdf8");
        }
      } else if (effect.type === "steal") {
        oppDeck.forEach(c => { c.ct += effect.amount; });
        log(`🦊 ${who}の${source}効果で相手全体のCT+${effect.amount}！`, "#38bdf8");
      } else if (effect.type === "scoutFreeze") {
        const sorted = [...oppDeck].sort((a, b) => b.ct - a.ct);
        if (sorted.length) {
          sorted[0].ct += effect.amount;
          log(`👁️ ${who}の${source}効果で相手の「${sorted[0].name}」を看破＆CT+${effect.amount}！`, "#38bdf8");
        }
      } else if (effect.type === "jamming") {
        const cooling = oppDeck.filter(c => c.ct > 0);
        if (cooling.length) {
          if (effect.all) {
            cooling.forEach(c => { c.ct += effect.amount; });
            log(`⛓️ ${who}の${source}効果で相手のCT中カード全体のCT+${effect.amount}！`, "#38bdf8");
          } else {
            const t = cooling[Math.floor(Math.random() * cooling.length)];
            t.ct += effect.amount;
            log(`⛓️ ${who}の${source}効果で相手の「${t.name}」のCT+${effect.amount}！`, "#38bdf8");
          }
        }
      } else if (effect.type === "thief") {
        const candidates = oppDeck.filter(c => c.name !== "ファントムシーフ");
        if (candidates.length) {
          const idx = Math.floor(Math.random() * candidates.length);
          const target = candidates[idx];
          const copiedName = target.name;
          if (effect.steal && oppDeck.length > 1) {
            oppDeck.splice(oppDeck.indexOf(target), 1);
            log(`🃏 ${who}の${source}効果で相手の「${copiedName}」を奪取！`, "#f472b6");
          } else {
            if (effect.addCt > 0) target.ct += effect.addCt;
            log(`🃏 ${who}の${source}効果で相手の「${copiedName}」をコピー！`, "#c084fc");
          }
          const maxH = isPlayer ? state.pMaxHand : state.cMaxHand;
          const resAdd = addOrFuseCardToDeck(selfDeck, maxH, copiedName, log);
          if (resAdd.action === "full" && isPlayer) {
            state.pending = copiedName;
            openDiscard();
          }
        }
      }
    }

    /*
     * ターン終了時のCT進行です。加速環境では通常より2減らし、
     * 今ターン使ったカードだけは進行後に固有の再使用CTへ設定し直します。
     */
    function tickCooldown(deck, selected, charKey, envCurrent) {
      deck.forEach(c => {
        if (c.ct > 0) c.ct = Math.max(0, c.ct - (envCurrent === "haste" ? 2 : 1));
      });
      if (selected) selected.ct = cooldown(selected, charKey);
    }

    function chooseCpuDualTargets() {
      const counts = { rock: 0, scissors: 0, paper: 0, special: 0 };
      state.pDeck.forEach(c => {
        const t = HAND_DATA[c.name]?.type;
        if (t && counts[t] !== undefined) counts[t] += 1;
      });
      if (state.pLastType) counts[state.pLastType] += 1.5;
      const sorted = ALL_ATTR_KEYS.slice().sort((a, b) => counts[b] - counts[a]);
      return [sorted[0] || "rock", sorted[1] || "scissors"];
    }

    function getCpuPersonalityScore(card) {
      const name = card.name;
      const info = HAND_DATA[name];
      if (!info) return 0;
      const type = info.type;
      switch (state.cCharKey) {
        case "berserker":
          return (state.cHp <= 2 ? Math.max(0, Number(info.damage) || 0) * 5 : 0) +
            (["ボム", "シザースエッジ", "カウンターグー", "カウンターチョキ"].includes(name) ? 3 : 0);
        case "guardian":
          return ["ガードグー", "アイギスガード", "ミラーウォール", "シールディクリー"].includes(name) ? 8 :
            (["ヒールパー", "ヒールグー", "バブルリバース"].includes(name) ? 4 : 0);
        case "trickster":
          return (type === "special" ? 4 : 0) +
            (["カオスダイス", "ファントムシーフ", "シャッフルプリズム", "ミラージュフィールド"].includes(name) ? 5 : 0);
        case "chronomancer":
          return ["クロックグー", "リセットチョキ", "ブレイクパー", "スタングー",
            "スティールチョキ", "フリーズパー", "スカウトアイ", "ジャミングロック"].includes(name) ? 8 : 0;
        case "charger":
          return (name === "チョキ" ? 7 : 0);
        case "alchemist":
          return ["ファントムシーフ", "シャッフルプリズム", "ソーラーフレア", "カオスダイス"].includes(name) ? 7 :
            (type === "special" ? 2 : 0);
        case "vampire":
          return ["ドレイングー", "ドレインパー", "ヒールパー", "ヒールグー"].includes(name) ? 9 : 0;
        case "monk":
          return BASIC_HANDS.includes(name) ? 5 : 0;
        default:
          return 0;
      }
    }

    /*
     * CPUの手を選びます。練習中はステップ指定のカードを優先し、
     * 通常は難易度に応じてランダム選択または候補同士の対戦結果を評価します。
     */
    function chooseCpuAction() {
      if (state.tutorialMode && tutorialPractice.active && tutorialPractice.step < TUTORIAL_PRACTICE_STEPS.length) {
        const cardName = TUTORIAL_PRACTICE_STEPS[tutorialPractice.step].cpuCard;
        const index = state.cDeck.findIndex(card => card.name === cardName && canPlayCard(card, state.cLock));
        if (index >= 0) return { mode: "playHand", index, od: "none", dualTargets: ["rock", "scissors"] };
      }
      const ready = playable(state.cDeck, state.cLock);
      const cDualTargets = chooseCpuDualTargets();
      let od = "none";
      if (!hasFieldRule("no_tactics")) {
        if (state.cCharKey === "berserker" && state.cHp <= 2 && state.charge >= OD_META.overkill.cost) {
          od = "overkill";
        } else if (state.cCharKey === "guardian" && state.cLock && state.charge >= OD_META.break_haste.cost) {
          od = "break_haste";
        } else if (state.difficulty === "hard" && state.charge >= 3) {
          od = state.cLock ? "break_haste" : "overkill";
        } else if (state.difficulty === "normal" && state.charge >= 3 && Math.random() < 0.45) {
          od = "break_haste";
        }
      }

      const secretPlayChance = Math.min(0.8,
        (state.difficulty === "hard" ? 0.5 : 0.35) + (state.cCharKey === "trickster" ? 0.25 : 0));
      if (!hasFieldRule("no_tactics") && state.cSecret &&
          canPlayCard(state.cSecret, state.cLock) && Math.random() < secretPlayChance) {
        return { mode: "playSecret", od, dualTargets: cDualTargets };
      }

      const secretSetChance = state.cCharKey === "trickster" ? 0.42 : 0.2;
      const personalityCanSetSecret = state.difficulty !== "easy" || state.cCharKey === "trickster";
      if (!hasFieldRule("no_tactics") && !state.cSecret &&
          ready.length >= 2 && personalityCanSetSecret && Math.random() < secretSetChance) {
        const spCandidate = ready.find(c => HAND_DATA[c.name].type === "special" && c.name !== "ボム");
        if (spCandidate) {
          const idx = state.cDeck.indexOf(spCandidate);
          return { mode: "setSecret", index: idx, od: "none", dualTargets: cDualTargets };
        }
      }

      if (!ready.length) return { mode: "pass", od: "none", dualTargets: cDualTargets };
      if (state.difficulty === "easy") {
        const personalityCandidate = ready.reduce((best, card) =>
          getCpuPersonalityScore(card) > getCpuPersonalityScore(best) ? card : best, ready[0]);
        const usePersonality = Math.random() < 0.45;
        const pick = getCpuPersonalityScore(personalityCandidate) > 0 && usePersonality
          ? personalityCandidate
          : ready[Math.floor(Math.random() * ready.length)];
        return { mode: "playHand", index: state.cDeck.indexOf(pick), od, dualTargets: cDualTargets };
      }

      const ctx = {
        pHp: state.pHp, cHp: state.cHp,
        pLock: state.pLock, cLock: state.cLock,
        pLastType: state.pLastType, cLastType: state.cLastType,
        pLastPower: state.pLastPower, cLastPower: state.cLastPower,
        pLastLost: state.pLastLost, cLastLost: state.cLastLost,
        pDualTargets: uiState.dualTargets, cDualTargets,
        charge: state.charge, env: state.env,
        pCharKey: state.pCharKey, cCharKey: state.cCharKey,
        pOd: "none", cOd: od
      };
      const pPlayable = playable(state.pDeck, state.pLock);
      const opponentCandidates = pPlayable.slice();
      if (state.pSecret && state.cRevealTurns > 0) {
        opponentCandidates.push({ ...state.pSecret, ct: 0 });
      }
      let bestCard = ready[0], score = -Infinity;

      ready.forEach(card => {
        let s = getCpuPersonalityScore(card);
        if (HAND_DATA[card.name].stageEnv && state.envMode === "random") s += 5;
        if (card.name === "バブルリバース") {
          if (card.lv >= 2) s += state.cLastLost ? 14 : -10;
        }
        if (card.name === "ミラーウォール") {
          const hasMatch = (state.pLastType && state.pDeck.some(pc => HAND_DATA[pc.name].type === state.pLastType)) ||
            state.pDeck.some(pc => getHandPower(pc) >= 2);
          s += hasMatch ? 9 : -6;
        }
        if (card.name === "デュアルブレイカー") {
          const hits = state.pDeck.filter(pc => cDualTargets.includes(HAND_DATA[pc.name].type)).length;
          s += hits * 4;
        }
        if (card.name === "トライデントロック" || card.name === "シザースエッジ" || card.name === "アイギスガード") {
          s += 4;
        }

        if (!opponentCandidates.length) s += 10;
        else {
          opponentCandidates.forEach(pc => {
            const r = evaluateClash(pc, card, ctx, true, null, null, null);
            if (r.winner === "cpu") s += 12;
            if (r.winner === "player") s -= 12;
            s += (r.pd * 4) - (r.cd * 4) + (r.cHeal * 3) - (r.pHeal * 3) + (r.chargeDelta * 2);
            if (r.nextPLock) s += 4;
          });
        }
        s += Math.random() * (state.difficulty === "normal" ? 10 : 2.5);
        if (s > score) { score = s; bestCard = card; }
      });
      return { mode: "playHand", index: state.cDeck.indexOf(bestCard), od, dualTargets: cDualTargets };
    }

    /*
     * 対戦計算の直前にODコストを払い、カード/固定状態へ即時効果を適用します。
     * オーバーキルは勝敗時の加算効果として選択情報を残し、他のODはこの時点で状態を更新します。
     * 戻り値はコストを支払ってODが実際に発動したかを示します。
     */
    function applyOdBeforeClash(odKey, isPlayer, deck, lockRef, logFn) {
      if (!odKey || odKey === "none") return false;
      if (hasFieldRule("no_tactics")) return false;
      const cost = OD_META[odKey].cost;
      if (state.charge < cost) return false;
      const log = logFn || ((t, c) => addLog(t, c));
      const who = isPlayer ? "あなた" : "相手";

      if (odKey === "break_haste") {
        state.charge -= cost;
        if (isPlayer) lockRef.pLock = null; else lockRef.cLock = null;
        deck.forEach(c => { if (c.ct > 0) c.ct = Math.max(0, c.ct - 1); });
        log(`⚡ ${who}がオーバードライブ【ブレイク＆ヘイスト】(消費${cost})を発動！固定解除＆全CT-1！`, "#f59e0b");
        return true;
      }
      if (odKey === "overkill") {
        state.charge -= cost;
        log(`💥 ${who}がオーバードライブ【オーバーキル】(消費${cost})をセット！`, "#f472b6");
        return true;
      }
      if (odKey === "reload_draw") {
        state.charge -= cost;
        const cooling = deck.filter(c => c.ct > 0);
        if (cooling.length) cooling[0].ct = 0;
        log(`🔄 ${who}がオーバードライブ【リロード＆ドロー】(消費${cost})を発動！CT0化＆ボーナス選択枠獲得！`, "#38bdf8");
        return true;
      }
      return false;
    }

    /*
     * プレイヤーの操作を実際の行動へ確定する入口です。
     * チュートリアル中なら指定された操作かを先に確認し、P2Pでは選択を送信して相手を待ち、
     * CPU戦ではCPU行動を決めてローカルターン解決へ渡します。
     */
    function submitAction(action) {
      if (state.isInputLocked) return;
      if (hasFieldRule("no_tactics") &&
          (action.mode === "setSecret" || action.mode === "playSecret" || uiState.selectedOd !== "none")) {
        showToast("このフィールド効果ではオーバードライブと伏せ札を使用できません。");
        return;
      }
      if (action.mode === "playHand" || action.mode === "setSecret") {
        const selectedCard = state.pDeck[action.index];
        if (!selectedCard || !canPlayCard(selectedCard, state.pLock)) {
          const reason = selectedCard ? getCardUnavailableReason(selectedCard, state.pLock) : "選択が無効です";
          showToast(`そのカードは使用できません（${reason}）。`);
          return;
        }
      }
      if (action.mode === "playSecret" &&
          (!state.pSecret || !canPlayCard(state.pSecret, state.pLock))) {
        const reason = state.pSecret
          ? getCardUnavailableReason(state.pSecret, state.pLock)
          : "伏せ札がありません";
        showToast(`伏せ札は現在使用できません（${reason}）。`);
        return;
      }
      if (state.tutorialMode && tutorialPractice.active && tutorialPractice.step < TUTORIAL_PRACTICE_STEPS.length) {
        const step = TUTORIAL_PRACTICE_STEPS[tutorialPractice.step];
        if (step.type === "secretSet") {
          const card = action.mode === "setSecret" ? state.pDeck[action.index] : null;
          if (!card || card.name !== step.secretCard) {
            showToast(`練習中は「${step.secretCard}」を伏せ札にセットしてください。`);
            return;
          }
        } else if (step.type === "secretPlay") {
          if (action.mode !== "playSecret") {
            showToast("セットした伏せ札を起動してください。");
            return;
          }
        } else if (step.type !== "play" && step.type !== "overdrive") {
          showToast("練習中は、画面の案内に従って操作してください。");
          return;
        } else {
          const card = action.mode === "playHand" ? state.pDeck[action.index] : null;
          if (!card || card.name !== step.playerCard) {
            showToast(`練習中は「${step.playerCard}」を選んでください。`);
            return;
          }
        }
        if (step.requiredOd && uiState.selectedOd !== step.requiredOd) {
          showToast("練習中は、案内されたオーバードライブを先に選択してください。");
          return;
        }
      }
      SFX.play("clash");
      const payload = {
        mode: action.mode,
        index: action.index !== undefined ? action.index : -1,
        od: hasFieldRule("no_tactics") ? "none" : uiState.selectedOd,
        dualTargets: [...uiState.dualTargets]
      };

      if (p2p.active) {
        if (p2p.myMove !== null) return;
        clearP2pTurnTimer();
        p2p.myMove = payload;
        state.isInputLocked = true;
        uiState.setSecretMode = false;
        render();
        sendP2p({ type: "move", action: payload });

        if (p2p.role === "host") {
          if (p2p.oppMove !== null && !p2p.resolving) hostResolveP2pTurn();
          else setP2pBanner(`⏳ ${p2p.oppName} が行動を選ぶのを待っています...`);
        } else {
          setP2pBanner(`⏳ ${p2p.oppName} の選択を待っています...`);
        }
        return;
      }

      const cpuAction = chooseCpuAction();
      resolveLocalCpuTurn(payload, cpuAction);
    }

    /*
     * CPU戦の1ターンを最後まで解決します。
     * 伏せ札セット/パスを先に処理し、通常戦闘ではOD適用→勝敗計算→HP/状態/CT更新→
     * 演出とログ→ターン/環境更新→敗北ボーナスまたは再描画、の順で進行します。
     */
    function resolveLocalCpuTurn(pAct, cAct) {
      uiState.setSecretMode = false;
      uiState.selectedOd = "none";

      let pSettingSecret = false, cSettingSecret = false;
      if (pAct.mode === "setSecret" && pAct.index >= 0 && pAct.index < state.pDeck.length && !state.pSecret) {
        const card = state.pDeck.splice(pAct.index, 1)[0];
        state.pSecret = { ...card, ct: 0 };
        pSettingSecret = true;
      }
      if (cAct.mode === "setSecret" && cAct.index >= 0 && cAct.index < state.cDeck.length && !state.cSecret) {
        const card = state.cDeck.splice(cAct.index, 1)[0];
        state.cSecret = { ...card, ct: 0 };
        cSettingSecret = true;
      }

      const pPlayable = playable(state.pDeck, state.pLock);
      const cPlayable = playable(state.cDeck, state.cLock);
      if (pSettingSecret) addLog("🕵️ あなたはシークレット伏せ札をセットした（このターンはパス）。", "#c7d2fe");
      if (cSettingSecret) addLog("🕵️ CPUがシークレット伏せ札をセットした（このターンはパス）。", "#c7d2fe");
      const pPassed = pAct.mode === "pass" || pSettingSecret;
      const cPassed = cAct.mode === "pass" || cSettingSecret;
      if (pPassed || cPassed) {
        let outcome = "draw", pDmgTaken = 0, cDmgTaken = 0;
        let pAttacker = null, cAttacker = null;
        if (pPassed && !cPassed) {
          cAttacker = cAct.mode === "playSecret" ? { ...state.cSecret, ct: 0 } : state.cDeck[cAct.index];
          if (cAct.mode === "playSecret") state.cSecret = null;
          cDmgTaken = getForcedPassDamage(cAttacker, state.charge, state.cCharKey, state.cHp, cAct.od, state.env);
          state.pHp -= cDmgTaken; state.pLastLost = true; state.cLastLost = false;
          state.cLastType = HAND_DATA[cAttacker.name].type; state.cLastPower = getHandPower(cAttacker);
          outcome = "cWin";
          addLog(`T${state.turn}: あなたはパスで強制敗北。${cAttacker.name}の攻撃を受けて${cDmgTaken}ダメージ！`, "#f87171");
        } else if (cPassed && !pPassed) {
          pAttacker = pAct.mode === "playSecret" ? { ...state.pSecret, ct: 0 } : state.pDeck[pAct.index];
          if (pAct.mode === "playSecret") state.pSecret = null;
          pDmgTaken = getForcedPassDamage(pAttacker, state.charge, state.pCharKey, state.pHp, pAct.od, state.env);
          state.cHp -= pDmgTaken; state.cLastLost = true; state.pLastLost = false;
          state.pLastType = HAND_DATA[pAttacker.name].type; state.pLastPower = getHandPower(pAttacker);
          outcome = "pWin";
          addLog(`T${state.turn}: CPUがパスで強制敗北。あなたの${pAttacker.name}が命中し${pDmgTaken}ダメージ！`, "#34d399");
        } else {
          state.pHp -= 1; state.cHp -= 1;
          pDmgTaken = 1; cDmgTaken = 1;
          state.pLastLost = true; state.cLastLost = true;
          addLog(`T${state.turn}: 双方パスで強制敗北。それぞれ1ダメージ！`, "#f87171");
        }
        const pClashText = pPassed ? "パス" : `${HAND_DATA[pAttacker.name].icon} ${pAttacker.name}`;
        const cClashText = cPassed ? "パス" : `${HAND_DATA[cAttacker.name].icon} ${cAttacker.name}`;
        document.getElementById("player-clash").textContent = `あなた: ${pClashText}`;
        document.getElementById("cpu-clash").textContent = `CPU: ${cClashText}`;
        if (pAttacker && pAct.mode === "playHand") tickCooldown(state.pDeck, pAttacker, state.pCharKey, state.env);
        else tickCooldown(state.pDeck, null, state.pCharKey, state.env);
        if (cAttacker && cAct.mode === "playHand") tickCooldown(state.cDeck, cAttacker, state.cCharKey, state.env);
        else tickCooldown(state.cDeck, null, state.cCharKey, state.env);
        if (outcome !== "draw") state.charge = 0;
        tickRevealTurns();
        triggerCrashImpact({ outcome, pDmgTaken, cDmgTaken, damageBreakdown: outcome === "cWin" ? `パスにより相手が強制勝利：${cDmgTaken}ダメージ` : (outcome === "pWin" ? `パスによりあなたが強制勝利：${pDmgTaken}ダメージ` : "双方パス") });
        advanceTurnAndEnv();
        if (checkGameOver(false)) return;
        if (outcome === "pWin") awardCpuDefeatBonus();
        if (state.tutorialMode && tutorialPractice.active &&
            TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]?.type === "secretSet" && pSettingSecret) {
          advanceTutorialPracticeSequence();
        }
        render();
        return;
      }

      let pc = null, fromSecretP = false;
      if (pAct.mode === "playSecret" && state.pSecret) {
        pc = { ...state.pSecret, ct: 0 };
        state.pSecret = null;
        fromSecretP = true;
      } else {
        pc = state.pDeck[pAct.index] || pPlayable[0];
      }

      let cc = null, fromSecretC = false;
      if (cAct.mode === "playSecret" && state.cSecret) {
        cc = { ...state.cSecret, ct: 0 };
        state.cSecret = null;
        fromSecretC = true;
      } else {
        cc = state.cDeck[cAct.index] || cPlayable[0];
      }

      const lockRef = { pLock: state.pLock, cLock: state.cLock };
      const usedOdP = applyOdBeforeClash(pAct.od, true, state.pDeck, lockRef);
      const usedOdC = applyOdBeforeClash(cAct.od, false, state.cDeck, lockRef);
      state.pLock = lockRef.pLock;
      state.cLock = lockRef.cLock;

      const pInfo = HAND_DATA[pc.name];
      const cInfo = HAND_DATA[cc.name];
      document.getElementById("player-clash").textContent = `${fromSecretP ? "🕵️ " : ""}${pInfo.icon} ${pc.name}${pc.lv >= 2 ? `(Lv.${pc.lv})` : ""}`;
      document.getElementById("cpu-clash").textContent = `${fromSecretC ? "🕵️ " : ""}${cInfo.icon} ${cc.name}${cc.lv >= 2 ? `(Lv.${cc.lv})` : ""}`;

      const ctx = {
        pHp: state.pHp, cHp: state.cHp,
        pLock: state.pLock, cLock: state.cLock,
        pLastType: state.pLastType, cLastType: state.cLastType,
        pLastPower: state.pLastPower, cLastPower: state.cLastPower,
        pLastLost: state.pLastLost, cLastLost: state.cLastLost,
        pDualTargets: pAct.dualTargets || uiState.dualTargets,
        cDualTargets: cAct.dualTargets || ["rock", "scissors"],
        pFogShield: state.pFogShield, cFogShield: state.cFogShield,
        charge: state.charge, env: state.env,
        pCharKey: state.pCharKey, cCharKey: state.cCharKey,
        pOd: usedOdP ? pAct.od : "none",
        cOd: usedOdC ? cAct.od : "none",
        pSecretUsed: fromSecretP,
        cSecretUsed: fromSecretC
      };
      const envRef = { env: state.env };
      const res = evaluateClash(pc, cc, ctx, false, envRef, state.pDeck, state.cDeck);
      state.env = envRef.env;
      state.pFogShield = res.pFogShield;
      state.cFogShield = res.cFogShield;

      // evaluateClash で計算されたスカウトアイ・ハンデスアイの効果をここで反映
      if (res.pRevealTurns > 0) {
        state.pRevealTurns = Math.max(state.pRevealTurns || 0, res.pRevealTurns);
      }
      if (res.cRevealTurns > 0) {
        state.cRevealTurns = Math.max(state.cRevealTurns || 0, res.cRevealTurns);
      }
      if (res.pHandesEye) {
        executeHandesEyeEffect(state, "p", "c", res.pHandesEyeLevel, (text) => addLog(text, "#c084fc"));
      }
      if (res.cHandesEye) {
        executeHandesEyeEffect(state, "c", "p", res.cHandesEyeLevel, (text) => addLog(text, "#f87171"));
      }

      if (res.clearPLock) state.pLock = null;
      if (res.clearCLock) state.cLock = null;
      if (res.nextPLock) state.pLock = res.nextPLock;
      if (res.nextCLock) state.cLock = res.nextCLock;
      else if (state.pLock && pc.name !== "ブレイクパー" && pc.name !== "アンカー" && pc.name !== "デュアルブレイカー") state.pLock = null;
      if (state.cLock && cc.name !== "ブレイクパー" && cc.name !== "アンカー" && cc.name !== "デュアルブレイカー") state.cLock = null;

      state.pLastType = pInfo.type;
      state.cLastType = cInfo.type;
      state.pLastPower = getHandPower(pc);
      state.cLastPower = getHandPower(cc);
      state.pLastLost = res.winner === "cpu";
      state.cLastLost = res.winner === "player";

      let actualPHeal = 0, actualCHeal = 0;
      if (res.pHeal > 0) {
        const before = state.pHp;
        state.pHp = Math.min(state.pMaxHp, state.pHp + res.pHeal);
        actualPHeal = state.pHp - before;
      }
      if (res.cHeal > 0) {
        const before = state.cHp;
        state.cHp = Math.min(state.cMaxHp, state.cHp + res.cHeal);
        actualCHeal = state.cHp - before;
      }
      if (state.pCharKey === "vampire" && res.cd >= 2) {
        const vh = Math.floor(res.cd / 2);
        const before = state.pHp;
        state.pHp = Math.min(state.pMaxHp, state.pHp + vh);
        actualPHeal += state.pHp - before;
        addLog(`🧛 ヴァンパイア効果でHP+${vh}吸収！`, "#f472b6");
      }
      if (state.cCharKey === "vampire" && res.pd >= 2) {
        const vh = Math.floor(res.pd / 2);
        const before = state.cHp;
        state.cHp = Math.min(state.cMaxHp, state.cHp + vh);
        actualCHeal += state.cHp - before;
      }

      const prevCharge = state.charge;
      if (res.resetCharge) state.charge = res.chargeDelta || 0;
      else state.charge += res.chargeDelta || 0;
      const chargeReset = Boolean(res.resetCharge && prevCharge > 0);
      const chargeDelta = state.charge > prevCharge ? state.charge - prevCharge : 0;

      state.pHp -= res.pd;
      state.cHp -= res.cd;

      if (res.stageMsg) addLog(`🌍 ${res.stageMsg}`, "#38bdf8");
      if (res.comboMsgs && res.comboMsgs.length) {
        res.comboMsgs.forEach(m => addLog(m, "#6ee7b7"));
      }
      addLog(`T${state.turn}: ${pInfo.icon}${pc.name} vs ${cInfo.icon}${cc.name} → ${res.msg}`, res.winner === "player" ? "#34d399" : (res.winner === "cpu" ? "#f87171" : "#93c5fd"));

      applySideEffect(res.pEffect, state.pDeck, state.cDeck, pc, true);
      applySideEffect(res.cEffect, state.cDeck, state.pDeck, cc, false);

      tickCooldown(state.pDeck, fromSecretP ? null : pc, state.pCharKey, state.env);
      tickCooldown(state.cDeck, fromSecretC ? null : cc, state.cCharKey, state.env);
      tickRevealTurns();

      const outcomeKind = res.winner === "player" ? "pWin" : (res.winner === "cpu" ? "cWin" : "draw");
      const highImpact = Boolean(
        fromSecretP || fromSecretC ||
        ["ボム", "呪いの人形", "カオスダイス", "トライデントロック", "デュアルブレイカー", "シザースエッジ", "バブルリバース", "ミラーウォール", "アイギスガード"].includes(pc.name) ||
        ["ボム", "呪いの人形", "カオスダイス", "トライデントロック", "デュアルブレイカー", "シザースエッジ", "バブルリバース", "ミラーウォール", "アイギスガード"].includes(cc.name)
      );
      const damageBreakdown = buildDamageBreakdown(pc, cc, ctx, res, envRef.env, "あなた", "CPU");
      triggerCrashImpact({
        outcome: outcomeKind,
        pDmgTaken: res.pd,
        cDmgTaken: res.cd,
        pHeal: actualPHeal,
        cHeal: actualCHeal,
        chargeDelta,
        chargeReset,
        usedOd: usedOdP ? pAct.od : (usedOdC ? cAct.od : "none"),
        isHighImpactCard: highImpact,
        damageBreakdown
      });

      const extraBonusSlots = (usedOdP && pAct.od === "reload_draw") ? 1 : 0;
      advanceTurnAndEnv();
      if (checkGameOver(false)) return;
      if (res.winner === "player") awardCpuDefeatBonus();

      if (state.tutorialMode && tutorialPractice.active && tutorialPractice.step < TUTORIAL_PRACTICE_STEPS.length) {
        const step = TUTORIAL_PRACTICE_STEPS[tutorialPractice.step];
        const isTutorialClash = step.type === "play" || step.type === "overdrive" || step.type === "secretPlay";
        if (isTutorialClash && step.playerBonus && res.winner === "cpu") {
          advanceTutorialPracticeSequence();
          state.bonusSlotsRemaining = 1;
          render();
          openBonusModal();
          return;
        }
        if (isTutorialClash && res.winner === step.outcome) {
          if (step.cpuBonus) awardTutorialCpuBonus(step.cpuBonus);
          advanceTutorialPracticeSequence();
          if (step.odBonus) {
            state.bonusSlotsRemaining = 1;
            render();
            openBonusModal();
            return;
          }
          render();
          return;
        }
      }

      if (res.winner === "cpu" || extraBonusSlots > 0) {
        state.bonusSlotsRemaining = Math.max(1, extraBonusSlots);
        openBonusModal();
      } else {
        render();
      }
    }

    /*
     * ホスト側で双方の選択を1ターン分だけ解決します。
     * ゲームルールの計算はCPU戦と同じevaluateClash等を使いますが、
     * 状態をhost/guest形式にまとめ、結果・ログ・演出情報をゲストへ送る点が異なります。
     */
    function hostResolveP2pTurn() {
      p2p.resolving = true;
      const hostAction = p2p.role === "host" ? p2p.myMove : p2p.oppMove;
      const guestAction = p2p.role === "guest" ? p2p.myMove : p2p.oppMove;
      p2p.myMove = null;
      p2p.oppMove = null;
      uiState.selectedOd = "none";

      const logs = [];
      const pushLog = (text, color = "#f1f5f9") => {
        logs.push({ text, color });
        addLog(text, color);
      };
      const hAct = normalizeP2pBattleAction(
        hostAction, state.pDeck, state.pLock, state.pSecret, p2p.playerName || "ホスト", pushLog
      );
      const gAct = normalizeP2pBattleAction(
        guestAction, state.cDeck, state.cLock, state.cSecret, p2p.oppName || "ゲスト", pushLog
      );

      let hSettingSecret = false, gSettingSecret = false;
      if (hAct.mode === "setSecret" && hAct.index >= 0 && hAct.index < state.pDeck.length && !state.pSecret) {
        const card = state.pDeck.splice(hAct.index, 1)[0];
        state.pSecret = { ...card, ct: 0 };
        hSettingSecret = true;
      }
      if (gAct.mode === "setSecret" && gAct.index >= 0 && gAct.index < state.cDeck.length && !state.cSecret) {
        const card = state.cDeck.splice(gAct.index, 1)[0];
        state.cSecret = { ...card, ct: 0 };
        gSettingSecret = true;
      }

      const hPlayable = playable(state.pDeck, state.pLock);
      const gPlayable = playable(state.cDeck, state.cLock);
      let pDmgTaken = 0, cDmgTaken = 0;
      let outcome = "none";
      let damageBreakdown = "";
      let usedOdH = false, usedOdG = false;

      if (hSettingSecret) pushLog(`🕵️ ${p2p.playerName} が伏せ札をセット（このターンはパス）。`, "#c7d2fe");
      if (gSettingSecret) pushLog(`🕵️ ${p2p.oppName} が伏せ札をセット（このターンはパス）。`, "#c7d2fe");
      const hPassed = hAct.mode === "pass" || hSettingSecret;
      const gPassed = gAct.mode === "pass" || gSettingSecret;
      if (hPassed || gPassed) {
        let hostAttacker = null, guestAttacker = null;
        let hostClashText = hPassed ? "パス" : "";
        let guestClashText = gPassed ? "パス" : "";
        if (hPassed && !gPassed) {
          guestAttacker = gAct.mode === "playSecret" ? { ...state.cSecret, ct: 0 } : state.cDeck[gAct.index];
          if (gAct.mode === "playSecret") state.cSecret = null;
          pDmgTaken = getForcedPassDamage(guestAttacker, state.charge, state.cCharKey, state.cHp, gAct.od, state.env);
          state.pHp -= pDmgTaken; state.pLastLost = true; state.cLastLost = false;
          state.cLastType = HAND_DATA[guestAttacker.name].type; state.cLastPower = getHandPower(guestAttacker);
          outcome = "cWin";
          guestClashText = `${p2p.oppName}: ${HAND_DATA[guestAttacker.name].icon} ${guestAttacker.name}`;
          damageBreakdown = `パスにより${p2p.oppName}が強制勝利：${pDmgTaken}ダメージ`;
          pushLog(`T${state.turn}: ${p2p.playerName} はパスで強制敗北。${guestAttacker.name}の攻撃を受けて${pDmgTaken}ダメージ！`, "#f87171");
        } else if (gPassed && !hPassed) {
          hostAttacker = hAct.mode === "playSecret" ? { ...state.pSecret, ct: 0 } : state.pDeck[hAct.index];
          if (hAct.mode === "playSecret") state.pSecret = null;
          cDmgTaken = getForcedPassDamage(hostAttacker, state.charge, state.pCharKey, state.pHp, hAct.od, state.env);
          state.cHp -= cDmgTaken; state.cLastLost = true; state.pLastLost = false;
          state.pLastType = HAND_DATA[hostAttacker.name].type; state.pLastPower = getHandPower(hostAttacker);
          outcome = "pWin";
          hostClashText = `${p2p.playerName}: ${HAND_DATA[hostAttacker.name].icon} ${hostAttacker.name}`;
          damageBreakdown = `パスにより${p2p.playerName}が強制勝利：${cDmgTaken}ダメージ`;
          pushLog(`T${state.turn}: ${p2p.oppName} はパスで強制敗北。${hostAttacker.name}が命中し${cDmgTaken}ダメージ！`, "#34d399");
        } else {
          outcome = "draw";
          state.pHp -= 1; state.cHp -= 1;
          pDmgTaken = 1; cDmgTaken = 1;
          state.pLastLost = true; state.cLastLost = true;
          pushLog(`T${state.turn}: 双方パスで強制敗北。それぞれ1ダメージ！`, "#f87171");
        }
        if (hostAttacker && hAct.mode === "playHand") tickCooldown(state.pDeck, hostAttacker, state.pCharKey, state.env);
        else tickCooldown(state.pDeck, null, state.pCharKey, state.env);
        if (guestAttacker && gAct.mode === "playHand") tickCooldown(state.cDeck, guestAttacker, state.cCharKey, state.env);
        else tickCooldown(state.cDeck, null, state.cCharKey, state.env);
        if (outcome !== "draw") state.charge = 0;
        tickRevealTurns();
        document.getElementById("player-clash").textContent = `${p2p.playerName}: ${hostClashText}`;
        document.getElementById("cpu-clash").textContent = `${p2p.oppName}: ${guestClashText}`;
        const hpEnded = state.pHp <= 0 || state.cHp <= 0;
        const reachedMaxTurn = !hpEnded && state.maxTurns > 0 && state.turn >= state.maxTurns;
        const isOver = hpEnded || reachedMaxTurn;
        const bonusSlots = { host: !isOver && outcome === "cWin" ? 1 : 0, guest: !isOver && outcome === "pWin" ? 1 : 0 };
        const hasBonus = bonusSlots.host > 0 || bonusSlots.guest > 0;
        const bonusFor = bonusSlots.host ? "host" : (bonusSlots.guest ? "guest" : null);
        p2p.pendingBonusSlots = bonusSlots;
        p2p.hostBonusDone = bonusSlots.host === 0;
        p2p.guestBonusDone = bonusSlots.guest === 0;
        if (!isOver && !hasBonus) {
          const nextTurn = state.turn + 1;
          if (state.envMode === "random" && (nextTurn - 1) % 3 === 0) {
            const pool = ENV_KEYS.filter(k => k !== state.env);
            state.env = pool[Math.floor(Math.random() * pool.length)];
            pushLog(`🎲 定期フィールド変化！「${ENVIRONMENTS[state.env].name}」へ移行！`, "#fbbf24");
          }
          state.turn = nextTurn;
          advanceFieldRulesForNextTurn().forEach(entry => pushLog(entry.text, entry.color || "#c4b5fd"));
        }
        const hostImpact = { outcome, pDmgTaken, cDmgTaken, pHeal: 0, cHeal: 0, chargeDelta: 0, chargeReset: false, usedOd: "none", isHighImpactCard: false, damageBreakdown };
        const guestImpact = { outcome: outcome === "pWin" ? "cWin" : (outcome === "cWin" ? "pWin" : outcome), pDmgTaken: cDmgTaken, cDmgTaken: pDmgTaken, pHeal: 0, cHeal: 0, chargeDelta: 0, chargeReset: false, usedOd: "none", isHighImpactCard: false, damageBreakdown };
        sendP2p({
          type: "turnResult",
          host: { hp: state.pHp, deck: state.pDeck, secret: state.pSecret, fogShield: state.pFogShield, lock: state.pLock, lastType: state.pLastType, lastPower: state.pLastPower, lastLost: state.pLastLost },
          guest: { hp: state.cHp, deck: state.cDeck, secret: state.cSecret, fogShield: state.cFogShield, lock: state.cLock, lastType: state.cLastType, lastPower: state.cLastPower, lastLost: state.cLastLost },
          env: state.env, fieldRules: state.fieldRules, bannedType: state.bannedType, charge: state.charge, turn: state.turn,
          hostRevealTurns: state.pRevealTurns, guestRevealTurns: state.cRevealTurns,
          hostClashText, guestClashText, logs, bonusFor, bonusSlots, gameOver: isOver, timeUp: reachedMaxTurn,
          hostImpact, guestImpact
        });
        p2p.resolving = false;
        if (isOver) {
          state.isInputLocked = true;
          clearP2pTurnTimer();
          setP2pBanner("");
          showGameOver(reachedMaxTurn);
        } else if (bonusSlots.host > 0) {
          state.bonusSlotsRemaining = bonusSlots.host;
          openBonusModal();
        } else if (bonusSlots.guest > 0) {
          state.isInputLocked = true;
          setP2pBanner(`⏳ ${p2p.oppName} がボーナスカードを選択しています...`);
        } else {
          p2p.myMove = null;
          p2p.oppMove = null;
          uiState.selectedOd = "none";
          uiState.setSecretMode = false;
          state.isInputLocked = false;
          setP2pBanner("");
          render();
          syncP2pTurnTimer(true);
        }
        return;
      }

      if (hAct.mode === "pass" && !hPlayable.length && gAct.mode === "pass" && !gPlayable.length) {
        pushLog(`T${state.turn}: 双方出せる手がなくパス。`);
      } else if (hAct.mode === "pass" && !hPlayable.length) {
        state.pHp -= 1; pDmgTaken = 1; outcome = "cWin";
        state.pLastLost = true; state.cLastLost = false;
        pushLog(`T${state.turn}: ${p2p.playerName} は出せる手がなくパス（不戦敗で1ダメ）。`, "#f87171");
      } else if (gAct.mode === "pass" && !gPlayable.length) {
        state.cHp -= 1; cDmgTaken = 1; outcome = "pWin";
        state.cLastLost = true; state.pLastLost = false;
        pushLog(`T${state.turn}: ${p2p.oppName} は出せる手がなくパス（不戦敗で1ダメ）。`, "#34d399");
      } else {
        let hc = null, fromSecretH = false;
        if (hAct.mode === "playSecret" && state.pSecret) { hc = { ...state.pSecret, ct: 0 }; state.pSecret = null; fromSecretH = true; }
        else hc = state.pDeck[hAct.index] || hPlayable[0];

        let gc = null, fromSecretG = false;
        if (gAct.mode === "playSecret" && state.cSecret) { gc = { ...state.cSecret, ct: 0 }; state.cSecret = null; fromSecretG = true; }
        else gc = state.cDeck[gAct.index] || gPlayable[0];

        const lockRef = { pLock: state.pLock, cLock: state.cLock };
        usedOdH = applyOdBeforeClash(hAct.od, true, state.pDeck, lockRef, pushLog);
        usedOdG = applyOdBeforeClash(gAct.od, false, state.cDeck, lockRef, pushLog);
        state.pLock = lockRef.pLock; state.cLock = lockRef.cLock;

        const hInfo = HAND_DATA[hc.name];
        const gInfo = HAND_DATA[gc.name];
        const ctx = {
          pHp: state.pHp, cHp: state.cHp,
          pLock: state.pLock, cLock: state.cLock,
          pLastType: state.pLastType, cLastType: state.cLastType,
          pLastPower: state.pLastPower, cLastPower: state.cLastPower,
          pLastLost: state.pLastLost, cLastLost: state.cLastLost,
          pDualTargets: hAct.dualTargets || ["rock", "scissors"],
          cDualTargets: gAct.dualTargets || ["rock", "scissors"],
          pFogShield: state.pFogShield, cFogShield: state.cFogShield,
          charge: state.charge, env: state.env,
          pCharKey: state.pCharKey, cCharKey: state.cCharKey,
          pOd: usedOdH ? hAct.od : "none",
          cOd: usedOdG ? gAct.od : "none",
          pSecretUsed: fromSecretH,
          cSecretUsed: fromSecretG
        };
        const envRef = { env: state.env };
        const res = evaluateClash(hc, gc, ctx, false, envRef, state.pDeck, state.cDeck);
        damageBreakdown = buildDamageBreakdown(
          hc, gc, ctx, res, envRef.env, p2p.playerName || "ホスト", p2p.oppName || "ゲスト"
        );
        state.env = envRef.env;
        state.pFogShield = res.pFogShield;
        state.cFogShield = res.cFogShield;

        // evaluateClash で計算されたスカウトアイ・ハンデスアイの効果をここで反映
        if (res.pRevealTurns > 0) {
          state.pRevealTurns = Math.max(state.pRevealTurns || 0, res.pRevealTurns);
        }
        if (res.cRevealTurns > 0) {
          state.cRevealTurns = Math.max(state.cRevealTurns || 0, res.cRevealTurns);
        }
        if (res.pHandesEye) {
          executeHandesEyeEffect(state, "p", "c", res.pHandesEyeLevel, (text) => pushLog(text, "#c084fc"));
        }
        if (res.cHandesEye) {
          executeHandesEyeEffect(state, "c", "p", res.cHandesEyeLevel, (text) => pushLog(text, "#f87171"));
        }

        if (res.clearPLock) state.pLock = null;
        if (res.clearCLock) state.cLock = null;
        if (res.nextPLock) state.pLock = res.nextPLock;
        if (res.nextCLock) state.cLock = res.nextCLock;
        else {
          if (state.pLock && hc.name !== "ブレイクパー" && hc.name !== "アンカー" && hc.name !== "デュアルブレイカー") state.pLock = null;
          if (state.cLock && gc.name !== "ブレイクパー" && gc.name !== "アンカー" && gc.name !== "デュアルブレイカー") state.cLock = null;
        }

        state.pLastType = hInfo.type;
        state.cLastType = gInfo.type;
        state.pLastPower = getHandPower(hc);
        state.cLastPower = getHandPower(gc);
        state.pLastLost = res.winner === "cpu";
        state.cLastLost = res.winner === "player";

        if (res.pHeal > 0) state.pHp = Math.min(state.pMaxHp, state.pHp + res.pHeal);
        if (res.cHeal > 0) state.cHp = Math.min(state.cMaxHp, state.cHp + res.cHeal);
        if (state.pCharKey === "vampire" && res.cd >= 2) {
          const vh = Math.floor(res.cd / 2);
          state.pHp = Math.min(state.pMaxHp, state.pHp + vh);
          pushLog(`🧛 ${p2p.playerName} のヴァンパイア効果でHP+${vh}吸収！`, "#f472b6");
        }
        if (state.cCharKey === "vampire" && res.pd >= 2) {
          const vh = Math.floor(res.pd / 2);
          state.cHp = Math.min(state.cMaxHp, state.cHp + vh);
          pushLog(`🧛 ${p2p.oppName} のヴァンパイア効果でHP+${vh}吸収！`, "#f472b6");
        }

        if (res.resetCharge) state.charge = res.chargeDelta || 0;
        else state.charge += res.chargeDelta || 0;

        state.pHp -= res.pd;
        state.cHp -= res.cd;
        pDmgTaken = res.pd;
        cDmgTaken = res.cd;
        outcome = res.winner === "player" ? "pWin" : (res.winner === "cpu" ? "cWin" : "draw");

        if (res.stageMsg) pushLog(`🌍 ${res.stageMsg}`, "#38bdf8");
        if (res.comboMsgs && res.comboMsgs.length) {
          res.comboMsgs.forEach(m => pushLog(m, "#6ee7b7"));
        }
        const winnerText = res.winner === "player" ? `${p2p.playerName}の勝ち（${res.cd}ダメ）！` : (res.winner === "cpu" ? `${p2p.oppName}の勝ち（${res.pd}ダメ）！` : res.msg);
        pushLog(`T${state.turn}: ${hInfo.icon}${hc.name} vs ${gInfo.icon}${gc.name} → ${winnerText}`, res.winner === "player" ? "#34d399" : (res.winner === "cpu" ? "#f87171" : "#93c5fd"));

        applySideEffect(res.pEffect, state.pDeck, state.cDeck, hc, true, pushLog);
        applySideEffect(res.cEffect, state.cDeck, state.pDeck, gc, false, pushLog);
        tickCooldown(state.pDeck, fromSecretH ? null : hc, state.pCharKey, state.env);
        tickCooldown(state.cDeck, fromSecretG ? null : gc, state.cCharKey, state.env);
      }

      tickRevealTurns();
      const hText = `${hAct.mode === "playSecret" ? "🕵️ " : ""}${hAct.mode === "pass" ? "パス" : (hAct.mode === "playSecret" ? "伏せ札起動" : `${HAND_DATA[state.pDeck[hAct.index]?.name]?.icon || ""} ${state.pDeck[hAct.index]?.name || ""}`)}`;
      const gText = `${gAct.mode === "playSecret" ? "🕵️ " : ""}${gAct.mode === "pass" ? "パス" : (gAct.mode === "playSecret" ? "伏せ札起動" : `${HAND_DATA[state.cDeck[gAct.index]?.name]?.icon || ""} ${state.cDeck[gAct.index]?.name || ""}`)}`;
      document.getElementById("player-clash").textContent = `${p2p.playerName}: ${hText}`;
      document.getElementById("cpu-clash").textContent = `${p2p.oppName}: ${gText}`;

      const hpEnded = state.pHp <= 0 || state.cHp <= 0;
      const reachedMaxTurn = !hpEnded && state.maxTurns > 0 && state.turn >= state.maxTurns;
      const isOver = hpEnded || reachedMaxTurn;

      const bonusSlots = {
        host: !isOver && usedOdH && hAct.od === "reload_draw" ? 1 : 0,
        guest: !isOver && usedOdG && gAct.od === "reload_draw" ? 1 : 0
      };
      if (!isOver) {
        if (outcome === "cWin") bonusSlots.host += 1;
        else if (outcome === "pWin") bonusSlots.guest += 1;
      }
      const hasBonus = bonusSlots.host > 0 || bonusSlots.guest > 0;
      const bonusFor = bonusSlots.host > 0 ? "host" : (bonusSlots.guest > 0 ? "guest" : null);
      p2p.pendingBonusSlots = bonusSlots;
      p2p.hostBonusDone = bonusSlots.host === 0;
      p2p.guestBonusDone = bonusSlots.guest === 0;

      if (!isOver && !hasBonus) {
        const nextTurn = state.turn + 1;
        let nextEnv = state.env;
        if (state.envMode === "random" && (nextTurn - 1) % 3 === 0) {
          const pool = ENV_KEYS.filter(k => k !== state.env);
          nextEnv = pool[Math.floor(Math.random() * pool.length)];
          pushLog(`🎲 定期フィールド変化！「${ENVIRONMENTS[nextEnv].name}」へ移行！`, "#fbbf24");
        }
        state.turn = nextTurn;
        state.env = nextEnv;
        advanceFieldRulesForNextTurn().forEach(entry => {
          pushLog(entry.text, entry.color || "#c4b5fd");
        });
      }

      const hostImpact = {
        outcome,
        pDmgTaken,
        cDmgTaken,
        chargeDelta: 0,
        chargeReset: false,
        usedOd: hAct.od || "none",
        isHighImpactCard: false,
        damageBreakdown
      };
      const guestImpact = {
        outcome: outcome === "pWin" ? "cWin" : (outcome === "cWin" ? "pWin" : outcome),
        pDmgTaken: cDmgTaken,
        cDmgTaken: pDmgTaken,
        chargeDelta: 0,
        chargeReset: false,
        usedOd: gAct.od || "none",
        isHighImpactCard: false,
        damageBreakdown
      };

      const payload = {
        type: "turnResult",
        hostRevealTurns: state.pRevealTurns,
        guestRevealTurns: state.cRevealTurns,
        host: { hp: state.pHp, deck: state.pDeck, secret: state.pSecret, fogShield: state.pFogShield, lock: state.pLock, lastType: state.pLastType, lastPower: state.pLastPower, lastLost: state.pLastLost },
        guest: { hp: state.cHp, deck: state.cDeck, secret: state.cSecret, fogShield: state.cFogShield, lock: state.cLock, lastType: state.cLastType, lastPower: state.cLastPower, lastLost: state.cLastLost },
        env: state.env, fieldRules: state.fieldRules, bannedType: state.bannedType,
        charge: state.charge, turn: state.turn,
        hostClashText: hText, guestClashText: gText,
        logs, bonusFor, bonusSlots, gameOver: isOver, timeUp: reachedMaxTurn,
        hostImpact, guestImpact
      };
      sendP2p(outPayload);
    }

    /*
     * P2Pで敗北ボーナス等のターン間処理が終わったあと、ホストが次ターンを開始します。
     * デッキ・伏せ札・環境・ターン番号を同期し、双方の入力ロックとタイマーを解除します。
     */
    function advanceToNextTurnHost(bonusLogs = []) {
      const nextTurn = state.turn + 1;
      let nextEnv = state.env;
      const logs = [...bonusLogs];
      if (state.envMode === "random" && (nextTurn - 1) % 3 === 0) {
        const pool = ENV_KEYS.filter(k => k !== state.env);
        nextEnv = pool[Math.floor(Math.random() * pool.length)];
        const m = `🎲 定期フィールド変化！「${ENVIRONMENTS[nextEnv].name}」へ移行！`;
        logs.push({ text: m, color: "#fbbf24" });
        addLog(m, "#fbbf24");
      }
      state.turn = nextTurn;
      state.env = nextEnv;
      const modeLog = advanceFieldRulesForNextTurn();
      if (modeLog) {
        logs.push({ text: modeLog, color: "#c4b5fd" });
        addLog(modeLog, "#c4b5fd");
      }
      p2p.myMove = null;
      p2p.oppMove = null;
      state.isInputLocked = false;
      setP2pBanner("");
      sendP2p({
        type: "nextTurn",
        turn: state.turn,
        env: state.env,
        fieldRules: state.fieldRules,
        bannedType: state.bannedType,
        hostRevealTurns: state.pRevealTurns,
        guestRevealTurns: state.cRevealTurns,
        hostDeck: state.pDeck,
        guestDeck: state.cDeck,
        hostSecret: state.pSecret,
        guestSecret: state.cSecret,
        logs
      });
      render();
      syncEnvironmentVisuals(false);
      syncP2pTurnTimer(true);
    }

    function tickRevealTurns(pScoutActivated = false, cScoutActivated = false) {
      if (!pScoutActivated) state.pRevealTurns = Math.max(0, state.pRevealTurns - 1);
      if (!cScoutActivated) state.cRevealTurns = Math.max(0, state.cRevealTurns - 1);
    }

    // CPU戦のターン番号を進め、ランダム環境設定なら3ターン周期のタイミングで次環境へ移します。
    function advanceTurnAndEnv() {
      state.turn += 1;
      if (state.envMode === "random" && (state.turn - 1) % 3 === 0) {
        const pool = ENV_KEYS.filter(k => k !== state.env);
        state.env = pool[Math.floor(Math.random() * pool.length)];
        addLog(`🎲 定期フィールド変化！「${ENVIRONMENTS[state.env].name}」へ移行！`, "#fbbf24");
      }
      const modeLog = advanceFieldRulesForNextTurn();
      if (modeLog) addLog(modeLog, "#c4b5fd");
    }

    // HP決着または最大ターン到達を確認し、終了時は入力を止めて結果モーダルを表示します。
    function checkGameOver(timeUp) {
      if (state.pHp <= 0 || state.cHp <= 0 || timeUp) {
        state.isInputLocked = true;
        showGameOver(timeUp);
        return true;
      }
      return false;
    }

    /*
     * HP決着/最大ターン到達の結果と、CPU/P2Pに応じた再戦ボタンを表示します。
     * 勝敗判定の入力は呼び出し側で確定済みで、ここでは文言・効果音・モーダルを選びます。
     */
    function showGameOver(timeUp) {
      const title = document.getElementById("gameover-title");
      const msg = document.getElementById("gameover-msg");
      const rematchBtn = document.getElementById("btn-rematch");
      document.getElementById("btn-reconnect").style.display = "none";
      const isP2p = Boolean(p2p.active);

      if (timeUp) {
        if (state.pHp > state.cHp) {
          title.textContent = "🎉 ターン終了・勝利！"; title.style.color = "#34d399";
          msg.textContent = `最大ターン到達！HP差（${state.pHp} vs ${state.cHp}）であなたの勝利！`;
          SFX.play("win");
        } else if (state.cHp > state.pHp) {
          title.textContent = "💀 ターン終了・敗北…"; title.style.color = "#f87171";
          msg.textContent = `最大ターン到達！HP差（${state.pHp} vs ${state.cHp}）で${isP2p ? p2p.oppName : "CPU"}の勝利。`;
          SFX.play("lose");
        } else {
          title.textContent = "🤝 ターン終了・引き分け"; title.style.color = "#60a5fa";
          msg.textContent = `最大ターン到達！双方HP ${state.pHp} で引き分けです。`;
          SFX.play("roundDraw");
        }
      } else if (state.pHp <= 0 && state.cHp <= 0) {
        title.textContent = "🤝 相打ち（引き分け）"; title.style.color = "#60a5fa";
        msg.textContent = "双方のHPが0になりました！";
        SFX.play("roundDraw");
      } else if (state.cHp <= 0) {
        title.textContent = "🎉 勝利！！"; title.style.color = "#34d399";
        msg.textContent = isP2p ? `${p2p.oppName} を撃破しました！` : "CPUを撃破しました！";
        SFX.play("win");
      } else {
        title.textContent = "💀 敗北…"; title.style.color = "#f87171";
        msg.textContent = isP2p ? `${p2p.oppName} に敗北しました…` : "HPが0になりました…";
        SFX.play("lose");
      }

      if (isP2p) {
        rematchBtn.style.display = "inline-block";
        rematchBtn.disabled = false;
        rematchBtn.textContent = p2p.oppRematchRequested ? `🔥 ${p2p.oppName}が再戦を希望！（クリックで開始）` : "🔄 同じ相手と再戦する";
      } else {
        rematchBtn.style.display = "none";
      }
      document.getElementById("gameover-modal").style.display = "flex";
    }

    /*
     * チャージ消費ドロー、錬成、敗北ボーナス、手札上限時の交換を扱います。
     * カードの追加・重複合成そのものはaddOrFuseCardToDeckへ集約し、
     * P2Pでは選択完了の合図を送ってホストの次ターン開始と同期します。
     */
    function executeChargeDraw() {
      if (state.isInputLocked) return;
      const tutorialStep = state.tutorialMode && tutorialPractice.active
        ? TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]
        : null;
      if (tutorialStep && tutorialStep.type !== "chargeDraw") {
        showToast("練習中は、画面の案内に従って操作してください。");
        return;
      }
      if (state.charge < 2) {
        showToast("チャージが2以上必要です（現在: " + state.charge + "）");
        return;
      }
      state.charge -= 2;
      SFX.play("charge");
      const pick = SPECIAL_POOL[Math.floor(Math.random() * SPECIAL_POOL.length)];
      addLog(`⚡ チャージ2を消費してドロー！「${pick}」を引きました！`, "#38bdf8");
      const res = addOrFuseCardToDeck(state.pDeck, state.pMaxHand, pick, (t, c) => addLog(t, c));
      if (res.action === "full") {
        state.pending = pick;
        openDiscard();
      } else {
        if (p2p.active) {
          sendP2p({ type: "syncState", charge: state.charge, deck: state.pDeck, log: `⚡ ${p2p.playerName} がチャージを消費してカードをドロー/合成しました。` });
        }
        if (tutorialStep && tutorialStep.type === "chargeDraw") advanceTutorialPracticeSequence();
        render();
      }
    }

    function openForgeModal(onDone) {
      if (state.isInputLocked) return;
      const tutorialStep = state.tutorialMode && tutorialPractice.active
        ? TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]
        : null;
      if (tutorialStep && tutorialStep.type !== "forge") {
        showToast("練習中は、画面の案内に従って操作してください。");
        return;
      }
      if (uiState.forgeUsesLeft <= 0) {
        showToast("このバトルでのカード錬成は上限（2回）に達しました。");
        return;
      }
      if (state.pDeck.length === 0) {
        showToast("錬成できる手札がありません。");
        return;
      }
      uiState.afterForgeCallback = onDone || null;
      const desc = document.getElementById("forge-modal-desc");
      desc.textContent = `素材にする手札を1枚選ぶと、そのカードは破棄されます。基本のグー・チョキ・パー以外からランダムに選ばれたカードを1枚獲得します。同名カードを所持している場合は合成されます（残り${uiState.forgeUsesLeft}回）。`;
      const box = document.getElementById("forge-choices");
      box.innerHTML = "";
      state.pDeck.forEach((card, idx) => {
        const info = HAND_DATA[card.name];
        const d = document.createElement("div");
        const protectedBasic = tutorialStep && BASIC_HANDS.includes(card.name);
        d.className = `card type-${info.type} ${cardClassByLv(card.lv)} ${protectedBasic ? "disabled" : ""}`;
        d.tabIndex = protectedBasic ? -1 : 0;
        d.setAttribute("role", "button");
        d.innerHTML = `
          <div>
            <div class="card-title"><span>${info.icon} ${card.name}</span><span class="badge-group">${lvBadgeHtml(card.lv, card.fuseBonus)}</span></div>
            <div class="card-desc">${cardActiveDesc(card)}</div>
          </div>
          <div style="font-size:0.72rem;color:#f59e0b;font-weight:bold;">🔥 このカードを錬成素材にする</div>
        `;
        d.addEventListener("click", () => executeForge(idx));
        box.appendChild(d);
      });
      document.getElementById("forge-modal").style.display = "flex";
    }

    function executeForge(sacIdx) {
      const tutorialStep = state.tutorialMode && tutorialPractice.active
        ? TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]
        : null;
      if (tutorialStep && tutorialStep.type !== "forge") {
        showToast("練習中は、画面の案内に従って操作してください。");
        return;
      }
      if (tutorialStep && BASIC_HANDS.includes(state.pDeck[sacIdx]?.name)) {
        showToast("この後の練習で使う基本カードは、錬成素材にできません。");
        return;
      }
      document.getElementById("forge-modal").style.display = "none";
      const sacrificed = state.pDeck.splice(sacIdx, 1)[0];
      uiState.forgeUsesLeft -= 1;

      const candidates = SPECIAL_POOL.filter(n => n !== sacrificed.name);
      const createdName = candidates[Math.floor(Math.random() * candidates.length)] || SPECIAL_POOL[0];
      addLog(`⚗️ 「${sacrificed.name}」を錬成し、「${createdName}」を生成！`, "#c084fc");

      const res = addOrFuseCardToDeck(state.pDeck, state.pMaxHand, createdName, (t, c) => addLog(t, c));
      if (res.action === "full") {
        state.pending = createdName;
        openDiscard();
        return;
      }

      if (p2p.active) {
        sendP2p({ type: "syncState", charge: state.charge, deck: state.pDeck, log: `⚗️ ${p2p.playerName} がカード錬成を行いました。` });
      }
      const cb = uiState.afterForgeCallback;
      uiState.afterForgeCallback = null;
      if (tutorialStep && tutorialStep.type === "forge") advanceTutorialPracticeSequence();
      render();
      if (typeof cb === "function") cb();
    }

    function toggleBonusVisibility() {
      const modal = document.getElementById("bonus-modal");
      const hidden = modal.classList.toggle("bonus-hidden");
      const button = document.getElementById("btn-hide-bonus");
      button.textContent = hidden ? "敗北ボーナスを表示" : "対戦画面を見る";
      button.setAttribute("aria-expanded", String(!hidden));
    }
    function openBonusModal() {
      state.isInputLocked = true;
      const skipButton = document.getElementById("btn-skip-bonus");
      const tutorialStep = state.tutorialMode && tutorialPractice.active
        ? TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]
        : null;
      const isTutorialBonus = tutorialStep?.type === "bonusChoice";
      skipButton.disabled = isTutorialBonus;
      skipButton.textContent = isTutorialBonus ? "練習中はボーナスカードを1枚選んでください。" : "今回は追加しない（見送る）";
      const count = CHARACTERS[state.pCharKey].bonusChoices;
      const pool = tutorialStep && tutorialStep.bonusPool
        ? [...tutorialStep.bonusPool]
        : [...CARD_POOL].sort(() => 0.5 - Math.random()).slice(0, count);
      const box = document.getElementById("bonus-choices");
      box.innerHTML = "";
      pool.forEach(name => {
        const info = HAND_DATA[name];
        const existing = state.pDeck.find(c => c.name === name);
        const d = document.createElement("div");
        d.className = `card type-${info.type}`;
        d.tabIndex = 0;
        d.setAttribute("role", "button");
        const badgeHtml = existing
          ? `<span class="fuse-badge">🧬 合成(Lv.${existing.lv}→${Math.min(3, existing.lv + 1)})</span>`
          : (info.isNew ? '<span class="new-badge">NEW</span>' : '');
        d.innerHTML = `
          <div>
            <div class="card-title"><span>${info.icon} ${name}</span><span class="badge-group">${badgeHtml}</span></div>
            <div class="card-desc">${info.desc}</div>
          </div>
          <div style="font-size:.7rem;color:#fbbf24">基本CT: ${info.cooldown}T</div>
        `;
        d.addEventListener("click", () => pickBonus(name));
        box.appendChild(d);
      });
      const modal = document.getElementById("bonus-modal");
      modal.classList.remove("bonus-hidden");
      document.getElementById("btn-hide-bonus").textContent = "対戦画面を見る";
      document.getElementById("btn-hide-bonus").setAttribute("aria-expanded", "true");
      modal.style.display = "flex";
    }

    function pickBonus(name) {
      document.getElementById("bonus-modal").style.display = "none";
      const res = addOrFuseCardToDeck(state.pDeck, state.pMaxHand, name, (t, c) => addLog(t, c));
      if (res.action === "full") {
        state.pending = name;
        openDiscard();
        return;
      }
      finishBonusStep();
    }

    function skipBonus() {
      if (state.tutorialMode && tutorialPractice.active &&
          TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]?.type === "bonusChoice") {
        showToast("練習中はボーナスカードを1枚選んでください。");
        return;
      }
      document.getElementById("bonus-modal").style.display = "none";
      addLog("敗北ボーナスを見送った。");
      finishBonusStep();
    }

    function finishBonusStep() {
      state.bonusSlotsRemaining = Math.max(0, (state.bonusSlotsRemaining || 1) - 1);
      if (state.bonusSlotsRemaining > 0) {
        openBonusModal();
        return;
      }
      if (p2p.active) {
        const bonusLogs = [{ text: `★ ${p2p.playerName} がボーナス選択を完了しました。`, color: "#fbbf24" }];
        if (p2p.role === "guest") {
          p2p.guestBonusDone = true;
          sendP2p({ type: "bonusDone", deck: state.pDeck, logs: bonusLogs });
          state.isInputLocked = true;
          setP2pBanner(`⏳ ${p2p.oppName} の次ターン開始を待っています...`);
          render();
        } else {
          p2p.hostBonusDone = true;
          if (p2p.guestBonusDone) {
            advanceToNextTurnHost(bonusLogs);
          } else {
            state.isInputLocked = true;
            setP2pBanner(`⏳ ${p2p.oppName} がボーナスカードを選択しています...`);
            render();
          }
        }
        return;
      }
      if (state.tutorialMode && tutorialPractice.active &&
          TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]?.type === "bonusChoice") {
        advanceTutorialPracticeSequence();
      }
      // advanceTutorialPracticeSequence() の末尾に追記
      const prevStep = tutorialPractice.step > 0
        ? TUTORIAL_PRACTICE_STEPS[tutorialPractice.step - 1]
        : null;
      if (prevStep?.checkpointAfter) {
        showToast("🎓 基礎編クリア！このまま応用編（チャージ・OD・伏せ札）へ進みます。不要な場合は右の「ガイドを終了」を押してください。");
      }
      if (checkGameOver(false)) return;
      state.isInputLocked = false;
      render();
    }

    function openDiscard() {
      const box = document.getElementById("discard-choices");
      box.innerHTML = "";
      state.pDeck.forEach((c, idx) => {
        const info = HAND_DATA[c.name];
        const d = document.createElement("div");
        d.className = `card type-${info.type} ${cardClassByLv(c.lv)}`;
        d.tabIndex = 0;
        d.setAttribute("role", "button");
        d.innerHTML = `<div class="card-title"><span>${info.icon} ${c.name}</span><span class="badge-group">${lvBadgeHtml(c.lv, c.fuseBonus)}</span></div><div class="card-desc">${cardActiveDesc(c)}</div>`;
        d.addEventListener("click", () => {
          const removed = state.pDeck.splice(idx, 1)[0];
          state.pDeck.push(createCardObj(state.pending, 1, 0, 0));
          addLog(`「${removed.name}」を捨て、「${state.pending}」を獲得！`, "#fbbf24");
          state.pending = null;
          document.getElementById("discard-modal").style.display = "none";
          finishBonusStep();
        });
        box.appendChild(d);
      });
      document.getElementById("discard-modal").style.display = "flex";
    }

    function cancelDiscard() {
      document.getElementById("discard-modal").style.display = "none";
      addLog(`手札上限のため「${state.pending}」を破棄した。`);
      state.pending = null;
      finishBonusStep();
    }

    function updateChatPanelVisibility() {
      const chatPanel = document.getElementById("p2p-chat-panel") || document.querySelector(".chat-panel");
      if (!chatPanel) return;

      // P2Pオンライン対戦中のみ表示（CPU戦・チュートリアルでは非表示）
      const isOnlineMatch = Boolean(state && state.difficulty === "p2p");
      chatPanel.style.display = isOnlineMatch ? "" : "none";
      document.getElementById("game-screen")?.classList.toggle("p2p-match-layout", isOnlineMatch);
    }

    function toggleBattleLogModal(forceOpen) {
      const modal = document.getElementById("battle-log-modal");
      if (!modal) return;
      const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : modal.style.display === "none";
      if (shouldOpen) updateBattleLogSummary();
      modal.style.display = shouldOpen ? "flex" : "none";
      const toggleButton = document.getElementById("btn-toggle-battle-log");
      if (toggleButton) toggleButton.setAttribute("aria-expanded", String(shouldOpen));

      if (shouldOpen) {
        const body = document.getElementById("battle-log-modal-body");
        if (body && !document.getElementById("battle-log-history-view").hidden) {
          body.scrollTop = body.scrollHeight;
        }
      }
    }

    function selectBattleLogView(view) {
      const selectedView = view === "status" ? "status" : "history";
      ["history", "status"].forEach(name => {
        const selected = name === selectedView;
        const tab = document.getElementById(`battle-log-${name}-tab`);
        const panel = document.getElementById(`battle-log-${name}-view`);
        if (tab) {
          tab.classList.toggle("active", selected);
          tab.setAttribute("aria-selected", String(selected));
          tab.tabIndex = selected ? 0 : -1;
        }
        if (panel) panel.hidden = !selected;
      });
    }

    function updateBattleLogSummary() {
      if (!state || !state.pDeck) return;

      const env = ENVIRONMENTS[state.env] || ENVIRONMENTS.normal;
      const setSummary = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
      };
      setSummary("log-summary-turn", state.maxTurns > 0
        ? `${state.turn} / ${state.maxTurns}`
        : `${state.turn}（上限なし）`);
      setSummary("log-summary-hp", `${Math.max(0, state.pHp)}/${state.pMaxHp} / ${Math.max(0, state.cHp)}/${state.cMaxHp}`);
      setSummary("log-summary-charge", `${state.charge}`);
      setSummary("log-summary-hands", `${state.pDeck.length}/${state.pMaxHand}枚 / ${state.cDeck.length}/${state.cMaxHand}枚`);
      setSummary("log-summary-environment", env.name);
      setSummary("log-summary-rules", getFieldRuleText(state.fieldRules, state.bannedType));
      setSummary("log-summary-player-move", document.getElementById("player-clash").textContent);
      setSummary("log-summary-opponent-move", document.getElementById("cpu-clash").textContent);
    }

    function clearBattleLog() {
      document.getElementById("battle-log").innerHTML = "";
      const body = document.getElementById("battle-log-modal-body");
      const countEl = document.getElementById("battle-log-count");
      if (body) body.innerHTML = "";
      if (countEl) countEl.textContent = "0";
      selectBattleLogView("history");
      toggleBattleLogModal(false);
    }

    function appendToLogModal(logEntry) {
      const body = document.getElementById("battle-log-modal-body");
      const countEl = document.getElementById("battle-log-count");
      if (!body) return;
      body.appendChild(logEntry.cloneNode(true));
      if (countEl) countEl.textContent = String(body.children.length);
      if (document.getElementById("battle-log-modal").style.display === "flex") {
        body.scrollTop = body.scrollHeight;
      }
    }

    // 6. HPバーの色変化（緑 → 黄 → 赤）
    function applyHpBarVisual(barEl, textEl, hp, maxHp) {
      if (!barEl) return;
      const ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
      barEl.style.width = `${ratio * 100}%`;
      barEl.classList.remove("hp-mid", "hp-low");
      if (ratio <= 0.25) {
        barEl.classList.add("hp-low");
        if (textEl) textEl.style.color = "#fca5a5";
      } else if (ratio <= 0.5) {
        barEl.classList.add("hp-mid");
        if (textEl) textEl.style.color = "#fde047";
      } else {
        if (textEl) textEl.style.color = "#6ee7b7";
      }
    }

    /*
     * stateとuiStateをDOMへ反映する画面描画の中心関数です。
     * HP/環境/手札/伏せ札/OD/CT/チュートリアル案内を毎回現在値から組み立て直します。
     * ゲーム状態を変更する場所ではなく、更新後の状態を画面へ表示する役割です。
     */
    function render() {
      if (!state || !state.pDeck) return;
      updateChatPanelVisibility();
      updateP2pRulesSummary();
      const activeTutorialStep = state.tutorialMode && tutorialPractice.active
        ? TUTORIAL_PRACTICE_STEPS[tutorialPractice.step]
        : null;
      const env = ENVIRONMENTS[state.env] || ENVIRONMENTS.normal;
      document.getElementById("env-name").textContent = env.name;
      document.getElementById("env-desc").textContent = env.desc;
      document.getElementById("env-combo-hint").textContent = `✨ 環境コンボ: ${env.comboShort}`;
      document.getElementById("field-rule-badge").textContent =
        `🧩 フィールド効果: ${getFieldRuleText(state.fieldRules, state.bannedType)}`;
      syncEnvironmentVisuals(false);

      const cycleBadge = document.getElementById("env-cycle-badge");
      if (state.envMode === "random") {
        const rem = 3 - ((state.turn - 1) % 3);
        cycleBadge.style.display = "inline-block";
        cycleBadge.textContent = `🎲 変化まであと ${rem}T`;
        cycleBadge.classList.toggle("urgent", rem === 1);
      } else {
        cycleBadge.style.display = "none";
        cycleBadge.classList.remove("urgent");
      }

      document.getElementById("charge-val").textContent = state.charge;
      document.getElementById("turn-label").textContent = state.maxTurns > 0 ? `ターン ${state.turn} / ${state.maxTurns}` : `ターン ${state.turn}`;

      document.getElementById("player-hp-text").textContent = `${Math.max(0, state.pHp)}/${state.pMaxHp}`;
      document.getElementById("cpu-hp-text").textContent = `${Math.max(0, state.cHp)}/${state.cMaxHp}`;
      const updateHpBar = (bar, hp, maxHp) => {
        const ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
        bar.style.width = `${ratio * 100}%`;
        bar.classList.toggle("hp-mid", ratio <= 0.5 && ratio > 0.25);
        bar.classList.toggle("hp-low", ratio <= 0.25);
      };
      updateHpBar(document.getElementById("player-hp-bar"), state.pHp, state.pMaxHp);
      updateHpBar(document.getElementById("cpu-hp-bar"), state.cHp, state.cMaxHp);

      document.getElementById("player-hand-count").textContent = state.pDeck.length;
      document.getElementById("player-hand-max").textContent = state.pMaxHand;

      const pLockEl = document.getElementById("player-lock-tag");
      const cLockEl = document.getElementById("cpu-lock-tag");
      pLockEl.style.display = state.pLock ? "inline-block" : "none";
      if (state.pLock) pLockEl.textContent = `🔒 ${TYPE_JP[state.pLock]}固定`;
      cLockEl.style.display = state.cLock ? "inline-block" : "none";
      if (state.cLock) cLockEl.textContent = `🔒 ${TYPE_JP[state.cLock]}固定`;

      const pBuffEl = document.getElementById("player-buff-tag");
      const cBuffEl = document.getElementById("cpu-buff-tag");
      const pBuffs = [];
      if (state.pFogShield > 0) pBuffs.push(`🌫️被ダメ-${state.pFogShield}`);
      if (state.pRevealTurns > 0) pBuffs.push(`👁️看破中`);
      pBuffEl.style.display = pBuffs.length ? "inline-block" : "none";
      if (pBuffs.length) pBuffEl.textContent = pBuffs.join(" / ");

      const cBuffs = [];
      if (state.cFogShield > 0) cBuffs.push(`🌫️被ダメ-${state.cFogShield}`);
      if (state.cRevealTurns > 0) cBuffs.push(`👁️看破中`);
      cBuffEl.style.display = cBuffs.length ? "inline-block" : "none";
      if (cBuffs.length) cBuffEl.textContent = cBuffs.join(" / ");

      const revivalTag = document.getElementById("player-revival-tag");
      const hasBubbleLv2 = state.pDeck.some(c => c.name === "バブルリバース" && c.lv >= 2);
      revivalTag.style.display = (hasBubbleLv2 && state.pLastLost) ? "inline-block" : "none";

      const selfSecretBadge = document.getElementById("self-secret-badge");
      const btnSetSecret = document.getElementById("btn-toggle-set-secret");
      const btnPlaySecret = document.getElementById("btn-play-secret");
      const btnClearSecret = document.getElementById("btn-clear-secret");
      const secretForbidden = hasFieldRule("no_tactics");
      if (state.pSecret) {
        const sInfo = HAND_DATA[state.pSecret.name];
        const secretLevel = `Lv.${state.pSecret.lv}`;
        const secretCooldown = cooldown(state.pSecret, state.pCharKey);
        const secretUnavailableReason = getCardUnavailableReason(state.pSecret, state.pLock);
        const fuseText = state.pSecret.fuseBonus > 0 ? ` / CT短縮-${state.pSecret.fuseBonus}` : "";
        selfSecretBadge.textContent = `🕵️ ${sInfo.icon} ${state.pSecret.name} ${secretLevel}${fuseText}`;
        selfSecretBadge.title = `${state.pSecret.name} ${secretLevel} / 発動時CT ${secretCooldown}T${fuseText} / 効果: ${cardActiveDesc(state.pSecret)}`;
        selfSecretBadge.setAttribute("aria-label", selfSecretBadge.title);
        btnSetSecret.textContent = "📥 伏せ札セット済み";
        btnSetSecret.classList.remove("active");
        btnSetSecret.disabled = true;
        btnPlaySecret.textContent = secretForbidden
          ? "🚫 このフィールドでは伏せ札禁止"
          : (secretUnavailableReason ? `🔒 伏せ札起動不可（${secretUnavailableReason}）` : "🚀 伏せ札を起動して出す");
        btnPlaySecret.disabled = secretForbidden || Boolean(secretUnavailableReason) || state.isInputLocked;
        btnClearSecret.disabled = state.isInputLocked;
      } else {
        selfSecretBadge.textContent = "空き";
        selfSecretBadge.removeAttribute("title");
        selfSecretBadge.removeAttribute("aria-label");
        btnSetSecret.textContent = secretForbidden
          ? "🚫 このフィールドでは伏せ札禁止"
          : (uiState.setSecretMode ? "📥 伏せ札セットモード: ON（手札を選択）" : "📥 伏せ札セットモード: OFF");
        btnSetSecret.classList.toggle("active", uiState.setSecretMode);
        btnSetSecret.disabled = secretForbidden || state.isInputLocked;
        btnPlaySecret.textContent = secretForbidden
          ? "🚫 このフィールドでは伏せ札禁止"
          : "🚀 伏せ札を起動して出す";
        btnPlaySecret.disabled = true;
        btnClearSecret.disabled = true;
      }
      btnSetSecret.classList.toggle(
        "tutorial-target-control",
        Boolean(activeTutorialStep && activeTutorialStep.type === "secretSet" && !uiState.setSecretMode)
      );
      btnPlaySecret.classList.toggle(
        "tutorial-target-control",
        Boolean(activeTutorialStep && activeTutorialStep.type === "secretPlay")
      );

      const oppSecretEl = document.getElementById("opp-secret-display");
      if (!state.cSecret) {
        oppSecretEl.textContent = "🕵️ 相手の伏せ札: なし";
      } else if (state.env === "fog" && state.pRevealTurns <= 0) {
        oppSecretEl.textContent = "🕵️ 相手の伏せ札: 濃霧により不明";
      } else {
        oppSecretEl.textContent = `🕵️ 相手の伏せ札: セット済み（${HAND_DATA[state.cSecret.name].icon} ${TYPE_JP[HAND_DATA[state.cSecret.name].type]}）`;
      }

      const oppLastEl = document.getElementById("opp-last-status");
      if (state.cLastType) {
        oppLastEl.textContent = `直前の相手手: ${TYPE_JP[state.cLastType]}（攻${state.cLastPower}）`;
      } else {
        oppLastEl.textContent = "直前の相手手: なし";
      }

      document.getElementById("dual-target-summary").textContent = `指定: ${getDualTargetLabel(uiState.dualTargets)}`;
      document.querySelectorAll("#dual-attr-choices .dual-attr-btn").forEach(btn => {
        btn.classList.toggle("picked", uiState.dualTargets.includes(btn.dataset.attr));
        btn.disabled = state.isInputLocked;
      });

      if (state.charge < OD_META[uiState.selectedOd].cost) {
        uiState.selectedOd = "none";
      }
      if (secretForbidden) uiState.selectedOd = "none";
      document.querySelectorAll(".od-opt-btn").forEach(btn => {
        const k = btn.dataset.od;
        btn.classList.toggle("selected", uiState.selectedOd === k);
        btn.classList.toggle(
          "tutorial-target-control",
          Boolean(activeTutorialStep && activeTutorialStep.requiredOd === k && uiState.selectedOd !== k)
        );
        btn.disabled = (secretForbidden && k !== "none") || state.charge < OD_META[k].cost || state.isInputLocked;
      });
      document.getElementById("od-status-label").textContent = secretForbidden
        ? "このフィールドではオーバードライブ使用不可"
        : `現在チャージ: ${state.charge}`;
      document.getElementById("od-effect-desc").textContent = OD_META[uiState.selectedOd].desc;

      const drawBtn = document.getElementById("btn-charge-draw");
      if (drawBtn) {
        drawBtn.disabled = state.charge < 2 || state.isInputLocked;
        drawBtn.classList.toggle("tutorial-target-control", activeTutorialStep?.type === "chargeDraw");
      }

      const forgeBtn = document.getElementById("btn-open-forge");
      if (forgeBtn) {
        forgeBtn.textContent = `⚗️ 錬成(残${uiState.forgeUsesLeft})`;
        forgeBtn.disabled = uiState.forgeUsesLeft <= 0 || state.pDeck.length === 0 || state.isInputLocked;
        forgeBtn.classList.toggle("tutorial-target-control", activeTutorialStep?.type === "forge");
      }

      const cpuHandEl = document.getElementById("cpu-hand");
      cpuHandEl.innerHTML = "";

      const canSeeOppCards = state.pRevealTurns > 0 || (state.tutorialMode && tutorialPractice.active);
      const canSeeOppCt = state.env !== "fog" || state.pRevealTurns > 0;
      if (canSeeOppCards) {
        if (state.cDeck.length === 0) {
          const empty = document.createElement("div");
          empty.className = "cpu-hand-summary";
          empty.textContent = "相手の手札はありません。";
          cpuHandEl.appendChild(empty);
        }
        state.cDeck.forEach(c => {
          const info = HAND_DATA[c.name];
          const d = document.createElement("div");
          d.className = `card cpu-card type-${info.type} ${cardClassByLv(c.lv)}`;
          d.innerHTML = `
            <div>
              <div class="card-title"><span>👁️ ${info.icon} ${c.name}</span><span class="badge-group">${lvBadgeHtml(c.lv, c.fuseBonus)}</span></div>
              <div class="card-desc">${cardActiveDesc(c)}</div>
            </div>
            <div style="font-size:.7rem;color:#93c5fd">基本CT: ${cooldown(c, state.cCharKey)}T</div>
          `;
          if (canSeeOppCt && c.ct > 0) d.innerHTML += `<div class="ct-overlay">⏳ CT ${c.ct}</div>`;
          else if (!canSeeOppCt) d.innerHTML += `<div class="ct-overlay">⏳ CT ???</div>`;
          cpuHandEl.appendChild(d);
        });
      } else {
        // 通常対戦時はグー系・チョキ系・パー系・特殊系の枚数のみ表示
        const counts = { rock: 0, scissors: 0, paper: 0, special: 0 };
        state.cDeck.forEach(c => {
          const t = HAND_DATA[c.name]?.type || "special";
          if (counts[t] !== undefined) counts[t]++;
          else counts.special++;
        });

        const summary = document.createElement("div");
        summary.className = "cpu-hand-summary";
        const items = [
          { key: "rock", icon: "✊", label: "グー系" },
          { key: "scissors", icon: "✌️", label: "チョキ系" },
          { key: "paper", icon: "🖐️", label: "パー系" },
          { key: "special", icon: "✨", label: "特殊系" }
        ];

        items.forEach(item => {
          const pill = document.createElement("span");
          pill.className = `hand-count-pill type-${item.key}`;
          pill.textContent = `${item.icon} ${item.label}: ${counts[item.key]}枚`;
          summary.appendChild(pill);
        });

        cpuHandEl.appendChild(summary);
      }

      const pHandEl = document.getElementById("player-hand");
      pHandEl.innerHTML = "";
      const readyList = playable(state.pDeck, state.pLock);
      const handFilter = uiState.handFilter;
      const typeOrder = { rock: 0, scissors: 1, paper: 2, special: 3 };
      const visibleHand = state.pDeck
        .map((card, index) => ({ card, index }))
        .filter(({ card }) => handFilter === "all" || HAND_DATA[card.name].type === handFilter);
      if (uiState.handSort === "available") {
        visibleHand.sort((a, b) =>
          Number(!canPlayCard(a.card, state.pLock)) - Number(!canPlayCard(b.card, state.pLock)) ||
          a.card.ct - b.card.ct || a.index - b.index
        );
      } else if (uiState.handSort === "type") {
        visibleHand.sort((a, b) =>
          typeOrder[HAND_DATA[a.card.name].type] - typeOrder[HAND_DATA[b.card.name].type] ||
          a.index - b.index
        );
      }
      document.getElementById("hand-visible-count").textContent = `表示 ${visibleHand.length}/${state.pDeck.length} 枚`;
      const canHighlightTutorialCard = activeTutorialStep &&
        (!activeTutorialStep.requiredOd || uiState.selectedOd === activeTutorialStep.requiredOd) &&
        (activeTutorialStep.type !== "secretSet" || uiState.setSecretMode);
      const tutorialTarget = canHighlightTutorialCard
        ? (activeTutorialStep.playerCard || activeTutorialStep.secretCard)
        : null;
      document.getElementById("pass-area").style.display =
        (!state.isInputLocked && !(state.tutorialMode && tutorialPractice.active)) ? "block" : "none";

      if (!visibleHand.length) {
        const empty = document.createElement("div");
        empty.textContent = "この属性のカードはありません。";
        empty.style.cssText = "color:#94a3b8;padding:12px;";
        pHandEl.appendChild(empty);
      }
      visibleHand.forEach(({ card: c, index: idx }, displayIndex) => {
        const info = HAND_DATA[c.name];
        const ok = canPlayCard(c, state.pLock);
        const isPlayableNow = ok && !state.isInputLocked;
        const d = document.createElement("div");
        const recentlyEvolved = evolvedCardVisual &&
          evolvedCardVisual.card === c && evolvedCardVisual.expiresAt > Date.now();
        d.className = `card type-${info.type} ${cardClassByLv(c.lv)} ${recentlyEvolved ? `evolved-card ${c.lv >= 3 ? "lv3" : ""}` : ""} ${(!ok || state.isInputLocked) ? "disabled" : ""} ${c.name === tutorialTarget ? "tutorial-target-card" : ""}`;
        d.tabIndex = 0;
        d.dataset.handIndex = String(idx);
        d.setAttribute("aria-keyshortcuts", String(displayIndex + 1));
        d.setAttribute("aria-label", `${c.name} ${cardActiveDesc(c)}。ホバーまたは長押しで対戦予測を表示`);
        const dynamicBadgesHtml = renderCardBadgesHtml(c, isPlayableNow);
        const newTag = info.isNew ? '<span class="new-badge">NEW</span>' : '';
        d.innerHTML = `
          <div>
            <div class="card-title"><span><span class="card-key-shortcut">${displayIndex + 1}</span>${info.icon} ${c.name}</span><span class="badge-group">${newTag}${lvBadgeHtml(c.lv, c.fuseBonus)}</span></div>
            <div class="card-desc">${cardActiveDesc(c)}</div>
            ${dynamicBadgesHtml}
          </div>
          <div style="font-size:.7rem;color:#93c5fd">基本CT: ${cooldown(c, state.pCharKey)}T</div>
        `;
        if (c.ct > 0) d.innerHTML += `<div class="ct-overlay">⏳ CT ${c.ct}</div>`;
        else if (!ok) d.innerHTML += `<div class="lock-overlay">🔒 ${getCardUnavailableReason(c, state.pLock)}</div>`;

        d.addEventListener("pointerenter", event => {
          if (event.pointerType === "mouse") showCardPreview(c, d);
        });
        d.addEventListener("pointerleave", hideCardPreview);
        d.addEventListener("focus", () => showCardPreview(c, d));
        d.addEventListener("blur", hideCardPreview);
        d.addEventListener("touchstart", () => {
          cardPreviewLongPress = false;
          clearTimeout(cardPreviewTimer);
          cardPreviewTimer = setTimeout(() => {
            cardPreviewLongPress = true;
            showCardPreview(c, d);
          }, 500);
        }, { passive: true });
        d.addEventListener("touchend", hideCardPreview, { passive: true });
        d.addEventListener("touchcancel", () => {
          cardPreviewLongPress = false;
          hideCardPreview();
        }, { passive: true });
        d.addEventListener("click", event => {
          if (cardPreviewLongPress) {
            cardPreviewLongPress = false;
            event.preventDefault();
            return;
          }
          hideCardPreview();
          if (state.isInputLocked) return;
          if (uiState.setSecretMode) {
            if (!ok) {
              showToast("このカードは現在セットできません。");
              return;
            }
            submitAction({ mode: "setSecret", index: idx });
            return;
          }
          if (!ok) return;
          submitAction({ mode: "playHand", index: idx });
        });
        pHandEl.appendChild(d);
      });
      updateBattleLogSummary();
    }
