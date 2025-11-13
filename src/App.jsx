import { useState, useEffect } from 'react'
import './App.css'

// Animated ASCII Art Component
const ASCIIArt = () => {
  return (
    <div className="ascii-art">
      <pre className="title-art">{`
    ╔══════════════════════════════════════════════════════════════════════════════════╗
    ║  ✧･ﾟ: *✧･ﾟ:*    🎪 MAGICAL TIC TAC TOE CHAMPIONSHIP 🎪    *:･ﾟ✧*:･ﾟ✧  ║
    ╠══════════════════════════════════════════════════════════════════════════════════╣
    ║                                                                              ║
    ║    ████████╗██╗ ██████╗    ████████╗ █████╗  ██████╗    ████████╗ ██████╗ ███████╗    ║
    ║    ╚══██╔══╝██║██╔════╝    ╚══██╔══╝██╔══██╗██╔════╝    ╚══██╔══╝██╔═══██╗██╔════╝    ║
    ║       ██║   ██║██║            ██║   ███████║██║            ██║   ██║   ██║█████╗      ║
    ║       ██║   ██║██║            ██║   ██╔══██║██║            ██║   ██║   ██║██╔══╝      ║
    ║       ██║   ██║╚██████╗       ██║   ██║  ██║╚██████╗       ██║   ╚██████╔╗███████╗    ║
    ║       ╚═╝   ╚═╝ ╚═════╝       ╚═╝   ╚═╝  ╚═╝ ╚═════╝       ╚═╝    ╚═════╝ ╚══════╝    ║
    ║                                                                              ║
    ║     🌟 X │ O │ X 🌟      🎭 EPIC BATTLE ARENA 🎭      🌟 O │ X │ O 🌟         ║
    ╚══════════════════════════════════════════════════════════════════════════════════╝`}</pre>
    </div>
  )
}

// Instructions Component
const Instructions = () => (
  <div className="instructions">
    <h3>🎯 How to Play</h3>
    <ul>
      <li>🎭 <strong>You are X</strong>, AI is O</li>
      <li>🎯 Get 3 in a row (horizontal, vertical, or diagonal) to win!</li>
      <li>🎚️ Choose difficulty: Easy (random), Medium (strategic), Hard (minimax)</li>
      <li>🎨 Pick your theme and enjoy the animations!</li>
      <li>🔄 Click "New Game" to restart anytime</li>
    </ul>
  </div>
)

// Square Component
const Square = ({ value, onClick, isWinning, theme }) => (
  <button 
    className={`square ${isWinning ? 'winning-square' : ''} ${theme}`} 
    onClick={onClick}
  >
    <span className={`symbol ${value ? 'animate-symbol' : ''}`}>
      {value}
    </span>
  </button>
)

// Board Component
const Board = ({ squares, onSquareClick, winningLine, theme }) => {
  const renderSquare = (i) => (
    <Square
      key={i}
      value={squares[i]}
      onClick={() => onSquareClick(i)}
      isWinning={winningLine && winningLine.includes(i)}
      theme={theme}
    />
  )

  return (
    <div className={`board ${theme}`}>
      <div className="board-row">
        {renderSquare(0)}{renderSquare(1)}{renderSquare(2)}
      </div>
      <div className="board-row">
        {renderSquare(3)}{renderSquare(4)}{renderSquare(5)}
      </div>
      <div className="board-row">
        {renderSquare(6)}{renderSquare(7)}{renderSquare(8)}
      </div>
    </div>
  )
}

// AI Logic Functions
const calculateWinner = (squares) => {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
  ]
  
  for (let line of lines) {
    const [a, b, c] = line
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line }
    }
  }
  return null
}

const getAvailableMoves = (squares) => {
  return squares.map((square, index) => square === null ? index : null)
                .filter(index => index !== null)
}

// Easy AI: Random move
const getEasyMove = (squares) => {
  const availableMoves = getAvailableMoves(squares)
  return availableMoves[Math.floor(Math.random() * availableMoves.length)]
}

// Medium AI: Try to win, block player, otherwise random
const getMediumMove = (squares) => {
  const availableMoves = getAvailableMoves(squares)
  
  // Try to win
  for (let move of availableMoves) {
    const testSquares = [...squares]
    testSquares[move] = 'O'
    if (calculateWinner(testSquares)?.winner === 'O') {
      return move
    }
  }
  
  // Block player from winning
  for (let move of availableMoves) {
    const testSquares = [...squares]
    testSquares[move] = 'X'
    if (calculateWinner(testSquares)?.winner === 'X') {
      return move
    }
  }
  
  // Take center if available
  if (squares[4] === null) return 4
  
  // Random move
  return getEasyMove(squares)
}

// Hard AI: Minimax algorithm
const minimax = (squares, depth, isMaximizing) => {
  const result = calculateWinner(squares)
  
  if (result?.winner === 'O') return 10 - depth
  if (result?.winner === 'X') return depth - 10
  if (getAvailableMoves(squares).length === 0) return 0
  
  if (isMaximizing) {
    let bestScore = -Infinity
    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        squares[i] = 'O'
        const score = minimax(squares, depth + 1, false)
        squares[i] = null
        bestScore = Math.max(score, bestScore)
      }
    }
    return bestScore
  } else {
    let bestScore = Infinity
    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        squares[i] = 'X'
        const score = minimax(squares, depth + 1, true)
        squares[i] = null
        bestScore = Math.min(score, bestScore)
      }
    }
    return bestScore
  }
}

const getHardMove = (squares) => {
  let bestScore = -Infinity
  let bestMove = 0
  
  for (let i = 0; i < 9; i++) {
    if (squares[i] === null) {
      squares[i] = 'O'
      const score = minimax(squares, 0, false)
      squares[i] = null
      if (score > bestScore) {
        bestScore = score
        bestMove = i
      }
    }
  }
  return bestMove
}

const getAIMove = (squares, difficulty) => {
  switch (difficulty) {
    case 'easy': return getEasyMove(squares)
    case 'medium': return getMediumMove(squares)
    case 'hard': return getHardMove(squares)
    default: return getEasyMove(squares)
  }
}

// Main Game Component
const Game = () => {
  const [squares, setSquares] = useState(Array(9).fill(null))
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [difficulty, setDifficulty] = useState('medium')
  const [theme, setTheme] = useState('classic')
  const [gameStarted, setGameStarted] = useState(false)
  const [stats, setStats] = useState({ wins: 0, losses: 0, draws: 0 })
  const [showParticles, setShowParticles] = useState(false)
  const [showWinAnimation, setShowWinAnimation] = useState(false)
  const [showWinnerBanner, setShowWinnerBanner] = useState(false)
  const [showLoseAnimation, setShowLoseAnimation] = useState(false)
  const [showNameInput, setShowNameInput] = useState(false)
  const [playerName, setPlayerName] = useState('')
  const [scoreboard, setScoreboard] = useState([])
  const [playerSymbol, setPlayerSymbol] = useState('X')
  const [playerAvatar, setPlayerAvatar] = useState(0)
  const [aiAvatar] = useState(0) // AI is always robot 🤖
  const [gameResultProcessed, setGameResultProcessed] = useState(false)

  // Available avatars for player selection
  const avatars = [
    { char: '🐱', name: 'Magic Cat' },
    { char: '🐶', name: 'Brave Puppy' },
    { char: '🦊', name: 'Clever Fox' },
    { char: '🐻', name: 'Gentle Bear' },
    { char: '🐸', name: 'Wise Frog' },
    { char: '🦄', name: 'Unicorn' },
    { char: '🧚‍♀️', name: 'Fairy' },
    { char: '🧙‍♂️', name: 'Wizard' },
    { char: '👸', name: 'Princess' },
    { char: '🦸‍♀️', name: 'Superhero' },
    { char: '👨‍🚀', name: 'Space Explorer' },
    { char: '🎃', name: 'Pumpkin Spirit' },
    { char: '👻', name: 'Friendly Ghost' },
    { char: '🦇', name: 'Night Bat' },
    { char: '🕷️', name: 'Spooky Spider' },
    { char: '🧛‍♀️', name: 'Vampire Queen' },
    { char: '🧟‍♂️', name: 'Zombie Hero' },
    { char: '🎭', name: 'Halloween Mask' },
    { char: '🔮', name: 'Crystal Witch' },
    { char: '⚰️', name: 'Spooky Coffin' },
    { char: '🤡', name: 'Jolly Clown' },
    { char: '🐉', name: 'Friendly Dragon' },
    { char: '👽', name: 'Curious Alien' },
    { char: '👾', name: 'Pixel Warrior' }
  ]

  const aiSymbol = playerSymbol === 'X' ? 'O' : 'X'
  const winner = calculateWinner(squares)
  const isDraw = !winner && squares.every(square => square !== null)

  useEffect(() => {
    if (!isPlayerTurn && !winner && !isDraw && gameStarted) {
      const timer = setTimeout(() => {
        const aiMove = getAIMove([...squares], difficulty)
        const newSquares = [...squares]
        newSquares[aiMove] = aiSymbol
        setSquares(newSquares)
        setIsPlayerTurn(true)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [isPlayerTurn, squares, winner, isDraw, difficulty, gameStarted, aiSymbol])

  useEffect(() => {
    if ((winner || isDraw) && !gameResultProcessed) {
      setGameResultProcessed(true)
      if (winner?.winner === playerSymbol) {
        setStats(prev => ({ ...prev, wins: prev.wins + 1 }))
        setShowWinAnimation(true)
        setShowParticles(true)
        
        // Show winner banner with avatar first
        setTimeout(() => {
          setShowWinnerBanner(true)
        }, 1000)
        
        // Then show name input after banner display
        setTimeout(() => {
          setShowNameInput(true)
        }, 4000)
        
        // Hide animations after full display
        setTimeout(() => {
          setShowWinAnimation(false)
          setShowParticles(false)
          setShowWinnerBanner(false)
        }, 7000)
      } else if (winner?.winner === aiSymbol) {
        setStats(prev => ({ ...prev, losses: prev.losses + 1 }))
        setShowLoseAnimation(true)
        setTimeout(() => setShowLoseAnimation(false), 3000)
      } else if (isDraw) {
        setStats(prev => ({ ...prev, draws: prev.draws + 1 }))
      }
    }
  }, [winner, isDraw, playerSymbol, aiSymbol, gameResultProcessed])

  const handleNameSubmit = (e) => {
    e.preventDefault()
    if (playerName.trim()) {
      const trimmedName = playerName.trim()
      setScoreboard(prev => {
        const existingPlayerIndex = prev.findIndex(player =>
          player.name.toLowerCase() === trimmedName.toLowerCase() &&
          player.avatar === playerAvatar
        )
        
        if (existingPlayerIndex !== -1) {
          // Player exists, increment wins
          const updatedScoreboard = [...prev]
          updatedScoreboard[existingPlayerIndex].wins += 1
          updatedScoreboard[existingPlayerIndex].lastPlayed = new Date().toLocaleDateString()
          // Sort by wins (descending)
          return updatedScoreboard.sort((a, b) => b.wins - a.wins)
        } else {
          // New player
          const newPlayer = {
            name: trimmedName,
            avatar: playerAvatar,
            avatarChar: avatars[playerAvatar].char,
            avatarName: avatars[playerAvatar].name,
            wins: 1,
            difficulty,
            lastPlayed: new Date().toLocaleDateString()
          }
          const updatedScoreboard = [newPlayer, ...prev]
          // Sort by wins (descending) and keep top 10
          return updatedScoreboard.sort((a, b) => b.wins - a.wins).slice(0, 10)
        }
      })
      setPlayerName('')
      setShowNameInput(false)
    }
  }

  const handleSquareClick = (i) => {
    if (squares[i] || winner || isDraw || !isPlayerTurn || !gameStarted) return
    
    const newSquares = [...squares]
    newSquares[i] = playerSymbol
    setSquares(newSquares)
    setIsPlayerTurn(false)
  }

  const resetGame = () => {
    setSquares(Array(9).fill(null))
    setIsPlayerTurn(true)
    setGameStarted(true)
    setShowWinAnimation(false)
    setShowWinnerBanner(false)
    setShowLoseAnimation(false)
    setShowNameInput(false)
    setShowParticles(false)
    setGameResultProcessed(false)
  }

  const getStatus = () => {
    if (winner) {
      return winner.winner === playerSymbol ? '🎉 You Win!' : '🤖 AI Wins!'
    } else if (isDraw) {
      return '🤝 Draw!'
    } else if (!gameStarted) {
      return '🎮 Ready to Play?'
    } else if (!isPlayerTurn) {
      return '🤖 AI is thinking...'
    } else {
      return '🎯 Your turn!'
    }
  }

  const themes = [
    { id: 'classic', name: '🎭 Classic', emoji: '🎭' },
    { id: 'neon', name: '⚡ Neon', emoji: '⚡' },
    { id: 'retro', name: '🕹️ Retro', emoji: '🕹️' },
    { id: 'nature', name: '🌿 Nature', emoji: '🌿' }
  ]

  return (
    <div className={`app ${theme}`}>
      {showParticles && <div className="particles"></div>}
      
      {/* Win Animation */}
      {showWinAnimation && (
        <div className="win-animation">
          <div className="win-banner">
            <div className="winner-text">🎉 WINNER! 🎉</div>
            <div className="winner-avatar">
              <div className="avatar-celebration">
                <ASCIIArt />
              </div>
            </div>
            <div className="confetti-shower">
              {[...Array(50)].map((_, i) => (
                <div key={i} className={`confetti confetti-${i % 5}`}>🎊</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Winner Banner with Player Avatar */}
      {showWinnerBanner && (
        <div className="winner-banner-modal">
          <div className="champion-display">
            <div className="champion-crown">👑</div>
            <div className="champion-title">CHAMPION!</div>
            <div className="champion-avatar-container">
              <div className="avatar-glow">
                <div className="champion-avatar">{avatars[playerAvatar].char}</div>
              </div>
              <div className="avatar-rings">
                <div className="ring ring-1"></div>
                <div className="ring ring-2"></div>
                <div className="ring ring-3"></div>
              </div>
            </div>
            <div className="champion-name">{avatars[playerAvatar].name}</div>
            <div className="victory-message">
              🏆 VICTORIOUS WARRIOR! 🏆
            </div>
            <div className="celebration-effects">
              <div className="sparkle sparkle-1">✨</div>
              <div className="sparkle sparkle-2">⭐</div>
              <div className="sparkle sparkle-3">💫</div>
              <div className="sparkle sparkle-4">🌟</div>
              <div className="sparkle sparkle-5">✨</div>
              <div className="sparkle sparkle-6">⭐</div>
            </div>
          </div>
        </div>
      )}

      {/* Lose Animation */}
      {showLoseAnimation && (
        <div className="lose-animation">
          <div className="lose-banner">
            <div className="loser-text">🤖 AI WINS! 🤖</div>
            <div className="try-again-text">Better luck next time!</div>
          </div>
        </div>
      )}

      {/* Name Input Modal */}
      {showNameInput && (
        <div className="name-input-modal">
          <div className="modal-content">
            <h2>🎉 Congratulations! 🎉</h2>
            <p>Enter your name for the scoreboard:</p>
            <form onSubmit={handleNameSubmit}>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Your name..."
                maxLength={20}
                autoFocus
              />
              <div className="modal-buttons">
                <button type="submit" disabled={!playerName.trim()}>
                  Add to Scoreboard
                </button>
                <button type="button" onClick={() => setShowNameInput(false)}>
                  Skip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <ASCIIArt />

      {/* Opponent Display */}
      <div className="opponent-display">
        <div className="player-info">
          <div className="player-avatar">{avatars[playerAvatar].char}</div>
          <div className="player-details">
            <div className="player-name">{avatars[playerAvatar].name}</div>
            <div className="player-symbol">Playing as: {playerSymbol}</div>
          </div>
        </div>
        
        <div className="vs-divider">⚔️ VS ⚔️</div>
        
        <div className="ai-info">
          <div className="ai-avatar">🤖</div>
          <div className="ai-details">
            <div className="ai-name">AI Robot</div>
            <div className="ai-symbol">Playing as: {aiSymbol}</div>
          </div>
        </div>
      </div>
      
      <div className="game-container">
        {/* Player Customization */}
        <div className="player-customization">
          <div className="customization-section">
            <label>⭕ Your Symbol:</label>
            <div className="symbol-selector">
              <button
                className={`symbol-btn ${playerSymbol === 'X' ? 'selected' : ''}`}
                onClick={() => setPlayerSymbol('X')}
                disabled={gameStarted && !winner && !isDraw}
              >
                X
              </button>
              <button
                className={`symbol-btn ${playerSymbol === 'O' ? 'selected' : ''}`}
                onClick={() => setPlayerSymbol('O')}
                disabled={gameStarted && !winner && !isDraw}
              >
                O
              </button>
            </div>
          </div>

          <div className="customization-section">
            <label>🎭 Your Avatar:</label>
            <div className="avatar-selector">
              {avatars.map((avatar, index) => (
                <button
                  key={index}
                  className={`avatar-btn ${playerAvatar === index ? 'selected' : ''}`}
                  onClick={() => setPlayerAvatar(index)}
                  disabled={gameStarted && !winner && !isDraw}
                  title={avatar.name}
                >
                  {avatar.char}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="controls">
          <div className="difficulty-selector">
            <label>🎚️ Difficulty:</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              disabled={gameStarted && !winner && !isDraw}
            >
              <option value="easy">😊 Easy</option>
              <option value="medium">🎯 Medium</option>
              <option value="hard">🔥 Hard</option>
            </select>
          </div>

          <div className="theme-selector">
            <label>🎨 Theme:</label>
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              {themes.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <button className="new-game-btn" onClick={resetGame}>
            🔄 New Game
          </button>
        </div>

        <div className="game-info">
          <div className={`status ${winner ? 'game-over' : ''}`}>
            {getStatus()}
          </div>
          
          <div className="stats">
            <div className="stat">🏆 Wins: {stats.wins}</div>
            <div className="stat">😅 Losses: {stats.losses}</div>
            <div className="stat">🤝 Draws: {stats.draws}</div>
          </div>
        </div>

        <Board
          squares={squares}
          onSquareClick={handleSquareClick}
          winningLine={winner?.line}
          theme={theme}
        />

        {!gameStarted && <Instructions />}

        {/* Scoreboard */}
        {scoreboard.length > 0 && (
          <div className="scoreboard">
            <h3>🏆 Hall of Fame 🏆</h3>
            <div className="scoreboard-list">
              {scoreboard.map((player, index) => (
                <div key={index} className={`scoreboard-entry ${index === 0 ? 'first-place' : ''}`}>
                  <div className="player-rank">#{index + 1}</div>
                  <div className="player-avatar-display">
                    <span className="avatar-char">{player.avatarChar}</span>
                    <span className="avatar-name">{player.avatarName}</span>
                  </div>
                  <div className="player-info">
                    <div className="player-name">{player.name}</div>
                    <div className="player-meta">
                      <span className="wins-count">🏆 {player.wins} wins</span>
                      <span className="last-played">Last: {player.lastPlayed}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Game