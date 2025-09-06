import React, { useState, useEffect, useRef } from 'react';

// Main App component containing all game logic and state
const App = () => {
  // Predefined game data
  const VILLAGERS = [
    { id: 1, name: 'Priest', portrait: 'http://googleusercontent.com/image_generation_content/0', fullBody: 'https://placehold.co/200x300/A9A48F/4A3C38?text=Priest', health: 100, maxHealth: 100, willpower: 15, task: { name: 'Hold Sermon', reducesPanic: 20 } },
    { id: 2, name: 'Farmer', portrait: 'http://googleusercontent.com/image_generation_content/1', fullBody: 'https://placehold.co/200x300/D0D0CE/4A3C38?text=Farmer', health: 120, maxHealth: 120, willpower: 5, task: { name: 'Stockpile Food', reducesPanic: 15 } },
    { id: 3, name: 'Apothecary', portrait: 'http://googleusercontent.com/image_generation_content/2', fullBody: 'https://placehold.co/200x300/5A7780/D0D0CE?text=Apothecary', health: 80, maxHealth: 80, willpower: 10, task: { name: 'Brew Potions', reducesPanic: 25 } },
    { id: 4, name: 'Trapper', portrait: 'http://googleusercontent.com/image_generation_content/3', fullBody: 'https://placehold.co/200x300/4A3C38/D0D0CE?text=Trapper', health: 150, maxHealth: 150, willpower: 8, task: { name: 'Set Traps', reducesPanic: 10 } },
  ];

  const ENEMIES = [
    { id: 1, name: 'Werewolf', fullBody: 'http://googleusercontent.com/image_generation_content/2', health: 250, maxHealth: 250, attack: 25, description: 'A powerful melee attacker with high Health and Attack.' },
    { id: 2, name: 'Will-o-the-Wisp', fullBody: 'http://googleusercontent.com/image_generation_content/2', health: 120, maxHealth: 120, attack: 15, description: 'A fast-moving, elusive creature with low Health but high Attack.' },
    { id: 3, name: 'Wendigo', fullBody: 'http://googleusercontent.com/image_generation_content/4', health: 400, maxHealth: 400, attack: 40, description: 'A powerful, lumbering beast with very high Health and devastating attacks.' },
  ];

  const MOON_PHASES = ['🌑 New Moon', '🌒 Waxing Crescent', '🌓 First Quarter', '🌔 Waxing Gibbous', '🌕 Full Moon', '🌖 Waning Gibbous', '🌗 Last Quarter', '🌘 Waning Crescent'];

  // Game state variables
  const [currentPhase, setCurrentPhase] = useState('Day');
  const [dayNumber, setDayNumber] = useState(1);
  const [townPanic, setTownPanic] = useState(0);
  const [etherealEnergy, setEtherealEnergy] = useState(50);
  const [moonPhaseIndex, setMoonPhaseIndex] = useState(0);
  const [villagers, setVillagers] = useState(VILLAGERS);
  const [currentEnemy, setCurrentEnemy] = useState(null);
  const [gameStatus, setGameStatus] = useState('Playing'); // 'Playing', 'Won', 'Lost'
  const [message, setMessage] = useState('');
  const [showInstructions, setShowInstructions] = useState(true);
  const [showPossessionMiniGame, setShowPossessionMiniGame] = useState(false);
  const [villagerToPossess, setVillagerToPossess] = useState(null);
  const [possessedVillagerId, setPossessedVillagerId] = useState(null);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  // Audio references
  const musicRef = useRef(null);
  const possessSoundRef = useRef(null);
  const healingSoundRef = useRef(null);
  const attackSoundRef = useRef(null);
  const endDaySoundRef = useRef(null);

  // Audio playback functions
  const playMusic = () => {
    if (musicRef.current) {
      musicRef.current.play();
      setIsPlayingMusic(true);
    }
  };

  const stopMusic = () => {
    if (musicRef.current) {
      musicRef.current.pause();
      musicRef.current.currentTime = 0;
      setIsPlayingMusic(false);
    }
  };

  const playSound = (soundRef) => {
    if (soundRef.current) {
      soundRef.current.currentTime = 0;
      soundRef.current.play();
    }
  };

  // Function to handle the possession mini-game result
  const handleMiniGameResult = (success) => {
    setShowPossessionMiniGame(false);
    if (success) {
      playSound(possessSoundRef);
      setPossessedVillagerId(villagerToPossess.id);
      setMessage("Possession successful! You can now complete a task with this villager.");
    } else {
      setPossessedVillagerId(null);
      setMessage("Possession failed. The villager's willpower was too strong.");
    }
  };


  // Function to handle the player's possession action
  const handlePossess = (villager) => {
    if (etherealEnergy < 5) {
      setMessage("Not enough Ethereal Energy to possess.");
      return;
    }
    setEtherealEnergy(prev => prev - 5);
    setVillagerToPossess(villager);
    setShowPossessionMiniGame(true);
  };

  // Function to handle a villager completing a task
  const handleCompleteTask = (villagerId) => {
    if (villagerId !== possessedVillagerId) {
      setMessage("You must possess a villager to complete a task with them.");
      return;
    }
    
    const villager = villagers.find(v => v.id === villagerId);
    if (!villager) return;
    
    // Calculate energy cost based on willpower
    const energyCost = 5 + villager.willpower;

    if (etherealEnergy < energyCost) {
      setMessage("Not enough Ethereal Energy to complete this task.");
      return;
    }

    setEtherealEnergy(prev => prev - energyCost);
    setTownPanic(prev => Math.max(0, prev - villager.task.reducesPanic));
    setMessage(`${villager.name} completed the task: ${villager.task.name}! Town Panic reduced by ${villager.task.reducesPanic}.`);
    setPossessedVillagerId(null);
  };

  // New function to handle healing during the Day Phase
  const handleHealingWhisper = (villagerId) => {
    const energyCost = 10;
    if (etherealEnergy < energyCost) {
      setMessage("Not enough Ethereal Energy to use a healing whisper.");
      return;
    }
    
    const villager = villagers.find(v => v.id === villagerId);
    if (!villager || villager.health >= villager.maxHealth) {
      setMessage(`${villager.name} is already at full health.`);
      return;
    }
    
    const healingAmount = Math.max(20, Math.floor(Math.random() * 11) + 20); // Heals 20-30 HP
    const newHealth = Math.min(villager.maxHealth, villager.health + healingAmount);
    
    setEtherealEnergy(prev => prev - energyCost);
    setVillagers(villagers.map(v =>
      v.id === villager.id ? { ...v, health: newHealth } : v
    ));
    setMessage(`You used a healing whisper on ${villager.name}'s wounds, restoring ${healingAmount} health.`);
  };

  // Function to handle the whisper action
  const handleWhisper = (type) => {
    if (etherealEnergy < 2) {
      setMessage("Not enough Ethereal Energy to whisper.");
      return;
    }
    setEtherealEnergy(prev => prev - 2);
    if (type === 'reduce') {
      setTownPanic(prev => Math.max(0, prev - 5));
      setMessage("You whispered words of calm. Town Panic slightly reduced.");
    } else {
      setTownPanic(prev => Math.min(100, prev + 5));
      setMessage("You whispered words of fear. Town Panic slightly increased.");
    }
  };

  // Function to handle a villager attacking an enemy
  const handleAttack = (villagerId) => {
    const villager = villagers.find(v => v.id === villagerId);
    if (!villager || villager.health <= 0) return;

    // Villager attacks enemy
    const damage = Math.max(0, villager.willpower + Math.floor(Math.random() * 5) - Math.floor(currentEnemy.attack / 5));
    setCurrentEnemy(prev => ({ ...prev, health: Math.max(0, prev.health - damage) }));
    setMessage(`${villager.name} attacks the ${currentEnemy.name} for ${damage} damage!`);
    playSound(attackSoundRef);

    // Enemy turn after villager's attack
    setTimeout(() => {
      if (currentEnemy.health > 0) {
        const activeVillagers = villagers.filter(v => v.health > 0);
        if (activeVillagers.length > 0) {
          const targetVillager = activeVillagers[Math.floor(Math.random() * activeVillagers.length)];
          const enemyDamage = Math.max(0, currentEnemy.attack + Math.floor(Math.random() * 5) - Math.floor(targetVillager.willpower / 5));
          const newVillagers = villagers.map(v =>
            v.id === targetVillager.id ? { ...v, health: Math.max(0, v.health - enemyDamage) } : v
          );
          setVillagers(newVillagers);
          setMessage(`The ${currentEnemy.name} attacks ${targetVillager.name} for ${enemyDamage} damage!`);
        }
      }
    }, 1000);
  };
  
  // New function to handle healing
  const handleHeal = (villagerId) => {
    const villager = villagers.find(v => v.id === villagerId);
    if (!villager || villager.health <= 0) return;

    // Healing amount is based on willpower
    const healingAmount = Math.max(5, villager.willpower + Math.floor(Math.random() * 3));
    const newHealth = Math.min(villager.maxHealth, villager.health + healingAmount);
    
    const newVillagers = villagers.map(v =>
      v.id === villager.id ? { ...v, health: newHealth } : v
    );
    setVillagers(newVillagers);
    setMessage(`${villager.name} anoints themselves with a healing salve, restoring ${healingAmount} health!`);
    playSound(healingSoundRef);

    // Enemy turn after villager's action
    setTimeout(() => {
      if (currentEnemy.health > 0) {
        const activeVillagers = villagers.filter(v => v.health > 0);
        if (activeVillagers.length > 0) {
          const targetVillager = activeVillagers[Math.floor(Math.random() * activeVillagers.length)];
          const enemyDamage = Math.max(0, currentEnemy.attack + Math.floor(Math.random() * 5) - Math.floor(targetVillager.willpower / 5));
          const newVillagers = villagers.map(v =>
            v.id === targetVillager.id ? { ...v, health: Math.max(0, v.health - enemyDamage) } : v
          );
          setVillagers(newVillagers);
          setMessage(`The ${currentEnemy.name} attacks ${targetVillager.name} for ${enemyDamage} damage!`);
        }
      }
    }, 1000);
  };

  // Function to end the current day and transition phases
  const endDay = () => {
    setMessage('');
    setDayNumber(prev => prev + 1);
    setEtherealEnergy(50);
    setMoonPhaseIndex(prev => (prev + 1) % MOON_PHASES.length);
    let panicIncrease = Math.floor(Math.random() * 10) + 5;
    if (currentEnemy) {
      panicIncrease += Math.floor(currentEnemy.attack / 2);
    }
    setTownPanic(prev => Math.min(100, prev + panicIncrease));
    setPossessedVillagerId(null);
    playSound(endDaySoundRef);

    // Check for game over conditions
    const livingVillagers = villagers.filter(v => v.health > 0);
    if (townPanic >= 100) {
      setGameStatus('Lost');
      setMessage('Town Panic reached 100! The village is consumed by fear.');
      return;
    }
    if (livingVillagers.length === 0) {
      setGameStatus('Lost');
      setMessage('All villagers have been lost. The evil has won.');
      return;
    }
    
    // Win condition check (simplified for prototype)
    if (dayNumber >= 10) {
      setGameStatus('Won');
      setMessage('You have survived the Midwinter and performed the ritual! The village is saved!');
      return;
    }

    // Chance of monster attack
    const attackChance = Math.random();
    if (attackChance > 0.5) { // 50% chance of a monster attack
      const randomEnemy = ENEMIES[Math.floor(Math.random() * ENEMIES.length)];
      setCurrentEnemy(randomEnemy);
      setCurrentPhase('Night');
      setMessage(`A ${randomEnemy.name} has appeared from the woods!`);
    } else {
      setCurrentPhase('Day');
      setMessage("A peaceful night. A new day begins.");
    }
  };

  // Effect to check for combat end conditions
  useEffect(() => {
    if (currentPhase === 'Night' && currentEnemy) {
      const livingVillagers = villagers.filter(v => v.health > 0);

      if (currentEnemy.health <= 0) {
        setTownPanic(prev => Math.max(0, prev - 10)); // Reward for winning combat
        setCurrentPhase('Day');
        setMessage(`You defeated the ${currentEnemy.name}! Town Panic reduced.`);
      } else if (livingVillagers.length === 0) {
        setGameStatus('Lost');
        setMessage('Your party was defeated in combat. The village is doomed.');
      }
    }
  }, [currentEnemy, villagers, currentPhase]);

  // UI components
  const GameStatus = ({ townPanic, etherealEnergy, dayNumber, moonPhase }) => (
    <div className="flex flex-col sm:flex-row justify-between items-center w-full max-w-2xl mx-auto px-6 py-4 text-gray-200 font-serif">
      <div className="flex flex-col items-start gap-2">
        <div className="text-xl">Day: <span className="text-gray-50 font-bold">{dayNumber}</span></div>
        <div className="text-xl"><span className="text-gray-50 font-bold">{moonPhase}</span></div>
      </div>
      <div className="flex-1 text-center w-full mt-4 sm:mt-0">
        <div className="text-2xl font-bold text-red-400">Town Panic: <span className="text-xl">{townPanic}%</span></div>
      </div>
      <div className="sm:text-right text-sm mt-4 sm:mt-0">
        <div className="flex justify-center sm:justify-end items-center gap-2 text-xl">Energy: <span className="text-yellow-400 drop-shadow-lg">✨</span></div>
        <div className="w-full h-4 bg-gray-800 rounded-full mt-1 border border-yellow-400 overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-yellow-500 to-yellow-800 transition-all duration-500 ease-in-out"
            style={{ width: `${(etherealEnergy / 50) * 100}%` }}
          ></div>
        </div>
        <div className="text-sm mt-1">{etherealEnergy}/50</div>
      </div>
    </div>
  );

  const DayPhase = () => (
    <div className="p-8">
      <h2 className="text-4xl text-yellow-400 font-bold mb-6 font-serif">Day Phase</h2>
      <p className="text-gray-200 mb-8 text-lg font-serif leading-relaxed">It is a new day. Use your Ethereal Energy to influence the townsfolk and manage the growing panic.</p>
      <div className="space-y-8">
        {villagers.filter(v => v.health > 0).map(villager => (
          <div key={villager.id} className={`bg-gray-800/70 p-6 rounded-lg shadow-xl shadow-black/50 border border-gray-600 transition-transform duration-300 transform hover:scale-[1.01] ${possessedVillagerId === villager.id ? 'bg-yellow-900/50 border-yellow-400/50' : ''}`}>
            <div className="flex items-center gap-6">
              <img src={villager.portrait} alt={`${villager.name} Portrait`} className="w-24 h-24 rounded-full border-2 border-gray-500 shadow-md"/>
              <div className="flex-1">
                <h3 className="text-3xl font-bold text-gray-50 font-serif">{villager.name}</h3>
                <div className="mt-2 text-gray-400 text-sm leading-snug">
                  <p>Willpower: {villager.willpower}</p>
                  <p>Task: {villager.task.name} (-{villager.task.reducesPanic}% Panic, <span className="text-yellow-400 drop-shadow-lg font-bold">{5 + villager.willpower}</span> Energy)</p>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-200">Health: {villager.health} / {villager.maxHealth}</div>
              <div className="w-full bg-gray-900 rounded-full h-4 mt-1 border border-green-600 overflow-hidden shadow-inner">
                <div
                  className="bg-green-600 h-full rounded-full transition-all duration-500 ease-in-out"
                  style={{ width: `${(villager.health / villager.maxHealth) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              <button
                onClick={() => handlePossess(villager)}
                className="bg-gray-700 text-gray-200 font-bold py-2 px-4 rounded-full shadow-inner shadow-white/10 hover:shadow-yellow-400/30 hover:bg-gray-600 transition-all duration-200"
                disabled={etherealEnergy < 5 || possessedVillagerId === villager.id}
              >
                Possess (5 Energy)
              </button>
              <button
                onClick={() => handleCompleteTask(villager.id)}
                className="bg-gray-700 text-gray-200 font-bold py-2 px-4 rounded-full shadow-inner shadow-white/10 hover:shadow-yellow-400/30 hover:bg-gray-600 transition-all duration-200"
                disabled={etherealEnergy < (5 + villager.willpower) || possessedVillagerId !== villager.id}
              >
                Complete Task
              </button>
              <button
                onClick={() => handleHealingWhisper(villager.id)}
                className="bg-green-800 text-gray-200 font-bold py-2 px-4 rounded-full shadow-inner shadow-white/10 hover:shadow-green-400/30 hover:bg-green-700 transition-all duration-200"
                disabled={etherealEnergy < 10 || villager.health >= villager.maxHealth}
              >
                Healing Whisper (10 Energy)
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-center gap-4">
        <button
          onClick={() => handleWhisper('reduce')}
          className="bg-blue-800 text-gray-200 font-bold py-3 px-6 rounded-full shadow-inner shadow-white/10 hover:shadow-yellow-400/30 hover:bg-blue-700 transition-all duration-200 disabled:opacity-50"
          disabled={etherealEnergy < 2}
        >
          Whisper Words of Calm (2 Energy)
        </button>
        <button
          onClick={endDay}
          className="bg-red-800 text-gray-200 font-bold py-3 px-6 rounded-full shadow-inner shadow-white/10 hover:shadow-red-400/30 hover:bg-red-700 transition-all duration-200"
        >
          End Day
        </button>
      </div>
    </div>
  );

  const PossessionMiniGame = ({ villager, onResult }) => {
    const barRef = useRef(null);

    const handlePossessClick = () => {
      const bar = barRef.current;
      if (!bar) return;
      
      const track = bar.parentNode;
      const trackRect = track.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      
      const barCenter = barRect.left + barRect.width / 2;
      const trackCenter = trackRect.left + trackRect.width / 2;
      const targetWidth = Math.max(20, (1 - (villager.willpower / 20)) * trackRect.width * 0.5);

      const success = (barCenter >= trackCenter - targetWidth / 2) && (barCenter <= trackCenter + targetWidth / 2);
      onResult(success);
    };

    return (
      <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 font-serif">
        <div className="bg-gray-800 border border-gray-600 p-8 rounded-lg shadow-2xl text-center max-w-lg w-full">
          <h3 className="text-3xl text-yellow-400 mb-4">Possessing {villager.name}</h3>
          <p className="text-gray-200 mb-6">Click when the ethereal energy is in the center of the bar to succeed. (Difficulty: {villager.willpower} Willpower)</p>
          <div className="relative h-8 bg-gray-900 rounded-full border-2 border-gray-700 overflow-hidden shadow-inner mb-6">
            <div className="absolute left-1/2 -translate-x-1/2 bg-yellow-400/50 h-full rounded-lg" style={{ width: `${Math.max(5, (1 - (villager.willpower / 20)) * 50)}%` }}></div>
            <div
              ref={barRef}
              className="absolute h-full w-4 bg-yellow-400 rounded-full drop-shadow-lg animate-ping-pong"
              style={{ animationDuration: `${Math.max(1, 4 - villager.willpower * 0.1)}s` }}
            ></div>
          </div>
          <button
            onClick={handlePossessClick}
            className="bg-red-800 text-gray-200 font-bold py-3 px-8 rounded-full shadow-inner shadow-white/10 hover:shadow-red-400/30 hover:bg-red-700 transition-all duration-200"
          >
            Possess!
          </button>
        </div>
        <style>{`
          @keyframes ping-pong {
            0% { left: 0%; transform: translateX(0); }
            100% { left: 100%; transform: translateX(-100%); }
          }
          .animate-ping-pong {
            animation: ping-pong linear infinite alternate;
          }
        `}</style>
      </div>
    );
  };


  const NightPhase = () => (
    <div className="p-8 text-center">
      <h2 className="text-4xl text-red-400 font-bold mb-6 font-serif">Night Phase</h2>
      <p className="text-gray-200 mb-8 text-lg font-serif">A monstrous presence has arrived!</p>

      {currentEnemy && (
        <div className="flex flex-col items-center mb-8">
          <div className="relative bg-gray-800/70 p-6 rounded-lg shadow-xl shadow-black/50 border border-gray-600 w-full max-w-sm">
            <img src={currentEnemy.fullBody} alt={`${currentEnemy.name} full body image`} className="mx-auto my-4 w-auto h-[350px] object-cover rounded-lg"/>
            <h3 className="text-3xl font-bold text-red-400 font-serif">{currentEnemy.name}</h3>
            <div className="text-sm text-gray-400 font-serif my-2">Attack: {currentEnemy.attack}</div>
            <div className="w-full bg-gray-900 rounded-full h-4 mt-4 border border-red-600 overflow-hidden shadow-inner">
              <div
                className="bg-red-600 h-4 rounded-full transition-all duration-500"
                style={{ width: `${(currentEnemy.health / currentEnemy.maxHealth) * 100}%` }}
              ></div>
            </div>
            <div className="text-gray-200 font-serif mt-1">{currentEnemy.health} / {currentEnemy.maxHealth} HP</div>
          </div>
        </div>
      )}

      <h3 className="text-2xl text-gray-200 font-bold mb-4 font-serif">Your Party</h3>
      <div className="flex justify-center gap-6 flex-wrap">
        {villagers.filter(v => v.health > 0).map(villager => (
          <div key={villager.id} className="bg-gray-700/70 p-4 rounded-lg shadow-xl shadow-black/50 text-gray-200 text-center transition-transform duration-300 transform hover:scale-[1.01]">
            <img src={villager.fullBody} alt={`${villager.name} full body image`} className="mx-auto my-2 w-auto h-[250px] object-cover rounded-lg"/>
            <h4 className="text-xl font-bold font-serif">{villager.name}</h4>
            <div className="text-sm mt-2 font-serif">Willpower: {villager.willpower}</div>
            <div className="w-full bg-gray-900 rounded-full h-4 mt-2 border border-green-600 overflow-hidden shadow-inner">
              <div
                className="bg-green-600 h-full rounded-full transition-all duration-500 ease-in-out"
                style={{ width: `${(villager.health / villager.maxHealth) * 100}%` }}
              ></div>
            </div>
            <div className="text-sm mt-1">Health: {villager.health} / {villager.maxHealth}</div>
            <div className="flex flex-col gap-2 mt-4">
              <button
                onClick={() => handleAttack(villager.id)}
                className="bg-red-800 text-gray-200 font-bold py-2 px-4 rounded-full shadow-inner shadow-white/10 hover:shadow-red-400/30 hover:bg-red-700 transition-all duration-200"
              >
                Attack
              </button>
              <button
                onClick={() => handleHeal(villager.id)}
                className="bg-green-800 text-gray-200 font-bold py-2 px-4 rounded-full shadow-inner shadow-white/10 hover:shadow-green-400/30 hover:bg-green-700 transition-all duration-200"
              >
                Anoint with Salve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 font-serif antialiased p-4 sm:p-8">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Taviraj:wght@400;700&display=swap');
        .font-serif { font-family: 'Taviraj', serif; }
      `}</style>
      <script src="https://cdn.tailwindcss.com"></script>
      <div className="max-w-4xl mx-auto rounded-xl shadow-2xl shadow-black/80 bg-gray-800 border-4 border-gray-700 min-h-[90vh] flex flex-col overflow-hidden">
        
        <audio ref={musicRef} src="https://www.zapsplat.com/wp-content/uploads/2015/sound-effects-00700/zapsplat_music_folk_somber_acoustic_guitar_001.mp3" loop></audio>
        <audio ref={possessSoundRef} src="https://www.zapsplat.com/wp-content/uploads/2015/sound-effects-00700/zapsplat_fantasy_spell_magical_teleport_whoosh_002_57256.mp3"></audio>
        <audio ref={healingSoundRef} src="https://www.zapsplat.com/wp-content/uploads/2015/sound-effects-00700/zapsplat_magical_chime_bell_001_57448.mp3"></audio>
        <audio ref={attackSoundRef} src="https://www.zapsplat.com/wp-content/uploads/2015/sound-effects-00700/zapsplat_monster_demon_growl_006_49706.mp3"></audio>
        <audio ref={endDaySoundRef} src="https://www.zapsplat.com/wp-content/uploads/2015/sound-effects-00700/zapsplat_door_creaking_opening_001_13032.mp3"></audio>

        {/* Main Game Content */}
        {gameStatus === 'Playing' && !showInstructions && (
          <>
            <GameStatus
              townPanic={townPanic}
              etherealEnergy={etherealEnergy}
              dayNumber={dayNumber}
              moonPhase={MOON_PHASES[moonPhaseIndex]}
            />
            <div className="flex-1 bg-gradient-to-br from-gray-900 to-gray-800 p-8 flex flex-col items-center text-center">
              {currentPhase === 'Day' && !showPossessionMiniGame ? <DayPhase /> : <NightPhase />}
              {currentPhase === 'Day' && showPossessionMiniGame && <PossessionMiniGame villager={villagerToPossess} onResult={handleMiniGameResult} />}
            </div>
            {message && (
              <div className="fixed bottom-0 left-0 right-0 p-4 bg-black bg-opacity-75 text-gray-200 text-center text-lg font-serif">
                {message}
              </div>
            )}
          </>
        )}

        {/* Start Screen */}
        {showInstructions && (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center text-gray-200">
            <h1 className="text-6xl font-bold mb-4 font-serif text-yellow-400">A Midwinter's Dark</h1>
            <img src='http://googleusercontent.com/image_generation_content/7' alt="A small rustic town at night in the wintery mountains" className="mx-auto my-8 rounded-lg shadow-lg" />
            <p className="text-xl mb-8 font-serif">A turn-based RPG set in a folkloric 19th-century village.</p>
            <p className="text-md mb-8 max-w-lg font-serif leading-relaxed">
              In a time when fear of the arcane runs deep, you must protect your village while concealing your true nature. Should your secret be revealed, the townsfolk's fear could turn on you, and your own people would see you as the monster.
            </p>
            <button
              onClick={() => {
                setShowInstructions(false);
                playMusic();
              }}
              className="bg-gray-700 text-gray-200 font-bold py-3 px-8 rounded-full shadow-inner shadow-white/10 hover:shadow-yellow-400/30 hover:bg-gray-600 transition-all duration-200"
            >
              Start Game
            </button>
          </div>
        )}

        {/* Game Over Screen */}
        {gameStatus !== 'Playing' && !showInstructions && (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-200">
            <h1 className="text-6xl font-bold mb-4 font-serif text-yellow-400">
              {gameStatus === 'Won' ? 'You Win!' : 'Game Over'}
            </h1>
            <p className="text-xl mb-8 font-serif">{message}</p>
            <button
              onClick={() => {
                setDayNumber(1);
                setTownPanic(0);
                setEtherealEnergy(50);
                setMoonPhaseIndex(0);
                setVillagers(VILLAGERS);
                setCurrentPhase('Day');
                setCurrentEnemy(null);
                setGameStatus('Playing');
                setMessage('');
                playMusic();
              }}
              className="bg-gray-700 text-gray-200 font-bold py-3 px-8 rounded-full shadow-inner shadow-white/10 hover:shadow-yellow-400/30 hover:bg-gray-600 transition-all duration-200"
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
