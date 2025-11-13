import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import App from './App'

// Mock timers for testing animations and delays
beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.runOnlyPendingTimers()
  vi.useRealTimers()
})

describe('AI Tic Tac Toe - Winner Banner and API Load Tests', () => {
  describe('Winner Banner Display', () => {
    it('should show winner banner before name input', async () => {
      render(<App />)
      
      // Start game
      const newGameBtn = screen.getByText('🔄 New Game')
      fireEvent.click(newGameBtn)
      
      // Simulate a winning game sequence (X wins)
      // Player X moves: positions 0, 1, 2 (horizontal win)
      const squares = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('square')
      )
      
      // Move 1: Player X at position 0
      fireEvent.click(squares[0])
      
      // AI move (simulate delay)
      vi.advanceTimersByTime(500)
      
      // Move 2: Player X at position 1
      fireEvent.click(squares[1])
      
      // AI move (simulate delay)
      vi.advanceTimersByTime(500)
      
      // Move 3: Player X at position 2 (winning move)
      fireEvent.click(squares[2])
      
      // Fast forward to winner banner display (1000ms delay)
      vi.advanceTimersByTime(1000)
      
      // Check that winner banner appears
      expect(screen.queryByText('CHAMPION!')).toBeInTheDocument()
      expect(screen.queryByText('VICTORIOUS WARRIOR!')).toBeInTheDocument()
      
      // Ensure name input is NOT visible yet
      expect(screen.queryByText('Enter your name for the scoreboard:')).not.toBeInTheDocument()
      
      // Fast forward to name input display (4000ms total delay)
      vi.advanceTimersByTime(3000)
      
      // Now name input should appear
      expect(screen.queryByText('Congratulations!')).toBeInTheDocument()
      expect(screen.queryByText('Enter your name for the scoreboard:')).toBeInTheDocument()
    })

    it('should display the correct player avatar in winner banner', async () => {
      render(<App />)
      
      // Select a specific avatar (e.g., Magic Cat - index 0)
      const avatarButtons = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('avatar-btn')
      )
      fireEvent.click(avatarButtons[2]) // Select Clever Fox
      
      // Start game and simulate win
      const newGameBtn = screen.getByText('🔄 New Game')
      fireEvent.click(newGameBtn)
      
      // Simulate winning game
      const squares = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('square')
      )
      fireEvent.click(squares[0])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[1])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[2])
      
      // Fast forward to winner banner
      vi.advanceTimersByTime(1000)
      
      // Check that the correct avatar (🦊) and name appear
      expect(screen.queryByText('🦊')).toBeInTheDocument()
      expect(screen.queryByText('Clever Fox')).toBeInTheDocument()
    })
  })

  describe('API Load Prevention Tests', () => {
    it('should prevent multiple rapid API calls during winner sequence', async () => {
      const consoleSpy = vi.spyOn(console, 'log')
      render(<App />)
      
      const newGameBtn = screen.getByText('🔄 New Game')
      
      // Simulate rapid clicking of new game button
      for (let i = 0; i < 10; i++) {
        fireEvent.click(newGameBtn)
      }
      
      // Only one game should start (no API overload)
      expect(screen.getByText('🎯 Your turn!')).toBeInTheDocument()
      
      consoleSpy.mockRestore()
    })

    it('should throttle winner animation state changes', async () => {
      render(<App />)
      
      const newGameBtn = screen.getByText('🔄 New Game')
      fireEvent.click(newGameBtn)
      
      // Simulate winning
      const squares = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('square')
      )
      fireEvent.click(squares[0])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[1])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[2])
      
      // Try to trigger multiple state changes rapidly
      for (let i = 0; i < 5; i++) {
        fireEvent.click(newGameBtn)
      }
      
      // Should only process one winner sequence
      vi.advanceTimersByTime(1000)
      expect(screen.getAllByText('CHAMPION!').length).toBe(1)
    })

    it('should handle leaderboard updates without API overload', async () => {
      render(<App />)
      
      // Win a game and add to leaderboard
      const newGameBtn = screen.getByText('🔄 New Game')
      fireEvent.click(newGameBtn)
      
      // Simulate win
      const squares = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('square')
      )
      fireEvent.click(squares[0])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[1])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[2])
      
      // Fast forward to name input
      vi.advanceTimersByTime(4000)
      
      // Enter name and submit
      const nameInput = screen.getByPlaceholderText('Your name...')
      fireEvent.change(nameInput, { target: { value: 'TestPlayer' } })
      
      const submitBtn = screen.getByText('Add to Scoreboard')
      fireEvent.click(submitBtn)
      
      // Check leaderboard appears
      expect(screen.queryByText('🏆 Hall of Fame 🏆')).toBeInTheDocument()
      expect(screen.queryByText('TestPlayer')).toBeInTheDocument()
      
      // Verify only one entry (no duplicate API calls)
      const playerEntries = screen.getAllByText('TestPlayer')
      expect(playerEntries.length).toBe(1)
    })
  })

  describe('Leaderboard Functionality', () => {
    it('should display leaderboard with single avatar correctly', async () => {
      render(<App />)
      
      // Select specific avatar (Magic Cat)
      const avatarButtons = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('avatar-btn')
      )
      fireEvent.click(avatarButtons[0]) // Magic Cat
      
      // Win game
      const newGameBtn = screen.getByText('🔄 New Game')
      fireEvent.click(newGameBtn)
      
      const squares = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('square')
      )
      fireEvent.click(squares[0])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[1])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[2])
      
      // Fast forward to name input
      vi.advanceTimersByTime(4000)
      
      // Add to leaderboard
      const nameInput = screen.getByPlaceholderText('Your name...')
      fireEvent.change(nameInput, { target: { value: 'AvatarTester' } })
      
      const submitBtn = screen.getByText('Add to Scoreboard')
      fireEvent.click(submitBtn)
      
      // Verify leaderboard entry
      expect(screen.queryByText('🏆 Hall of Fame 🏆')).toBeInTheDocument()
      expect(screen.queryByText('AvatarTester')).toBeInTheDocument()
      expect(screen.queryByText('🐱')).toBeInTheDocument() // Magic Cat avatar
      expect(screen.queryByText('Magic Cat')).toBeInTheDocument()
      expect(screen.queryByText('🏆 1 wins')).toBeInTheDocument()
      
      // Check first place styling
      const firstPlaceEntry = screen.getByText('AvatarTester').closest('.scoreboard-entry')
      expect(firstPlaceEntry).toHaveClass('first-place')
    })

    it('should update existing player wins correctly', async () => {
      render(<App />)
      
      // First win
      let newGameBtn = screen.getByText('🔄 New Game')
      fireEvent.click(newGameBtn)
      
      let squares = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('square')
      )
      fireEvent.click(squares[0])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[1])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[2])
      
      vi.advanceTimersByTime(4000)
      
      let nameInput = screen.getByPlaceholderText('Your name...')
      fireEvent.change(nameInput, { target: { value: 'RepeatedWinner' } })
      
      let submitBtn = screen.getByText('Add to Scoreboard')
      fireEvent.click(submitBtn)
      
      // Second win with same player
      newGameBtn = screen.getByText('🔄 New Game')
      fireEvent.click(newGameBtn)
      
      squares = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('square')
      )
      fireEvent.click(squares[0])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[1])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[2])
      
      vi.advanceTimersByTime(4000)
      
      nameInput = screen.getByPlaceholderText('Your name...')
      fireEvent.change(nameInput, { target: { value: 'RepeatedWinner' } })
      
      submitBtn = screen.getByText('Add to Scoreboard')
      fireEvent.click(submitBtn)
      
      // Should show 2 wins, not duplicate entries
      expect(screen.queryByText('🏆 2 wins')).toBeInTheDocument()
      const playerEntries = screen.getAllByText('RepeatedWinner')
      expect(playerEntries.length).toBe(1) // Only one entry, updated wins
    })
  })

  describe('Performance and Memory Tests', () => {
    it('should clean up timers properly', async () => {
      const { unmount } = render(<App />)
      
      // Start winner sequence
      const newGameBtn = screen.getByText('🔄 New Game')
      fireEvent.click(newGameBtn)
      
      const squares = screen.getAllByRole('button').filter(btn => 
        btn.className.includes('square')
      )
      fireEvent.click(squares[0])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[1])
      vi.advanceTimersByTime(500)
      fireEvent.click(squares[2])
      
      // Unmount before timers complete
      unmount()
      
      // Advance timers - should not cause errors
      expect(() => {
        vi.advanceTimersByTime(10000)
      }).not.toThrow()
    })

    it('should limit leaderboard entries to prevent memory bloat', async () => {
      render(<App />)
      
      // Add 15 different winners (more than the 10 limit)
      for (let i = 0; i < 15; i++) {
        const newGameBtn = screen.getByText('🔄 New Game')
        fireEvent.click(newGameBtn)
        
        const squares = screen.getAllByRole('button').filter(btn => 
          btn.className.includes('square')
        )
        fireEvent.click(squares[0])
        vi.advanceTimersByTime(500)
        fireEvent.click(squares[1])
        vi.advanceTimersByTime(500)
        fireEvent.click(squares[2])
        
        vi.advanceTimersByTime(4000)
        
        const nameInput = screen.getByPlaceholderText('Your name...')
        fireEvent.change(nameInput, { target: { value: `Player${i}` } })
        
        const submitBtn = screen.getByText('Add to Scoreboard')
        fireEvent.click(submitBtn)
      }
      
      // Should only show top 10 players
      const leaderboardEntries = screen.getAllByText(/Player\d+/)
      expect(leaderboardEntries.length).toBeLessThanOrEqual(10)
    })
  })
})