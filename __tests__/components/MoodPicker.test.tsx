import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MoodPicker } from '@/app/components/MoodPicker'

describe('MoodPicker', () => {
  it('renders all 15 mood buttons', () => {
    render(<MoodPicker selected={null} onSelect={jest.fn()} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(15)
  })

  it('calls onSelect with the emoji when a mood is clicked', async () => {
    const onSelect = jest.fn()
    render(<MoodPicker selected={null} onSelect={onSelect} />)
    await userEvent.click(screen.getByTitle('Happy'))
    expect(onSelect).toHaveBeenCalledWith('😊')
  })

  it('applies selected styling to the active mood', () => {
    render(<MoodPicker selected="😊" onSelect={jest.fn()} />)
    const happyButton = screen.getByTitle('Happy')
    expect(happyButton.className).toContain('bg-white/30')
  })

  it('does not apply selected styling to unselected moods', () => {
    render(<MoodPicker selected="😊" onSelect={jest.fn()} />)
    const sadButton = screen.getByTitle('Sad')
    expect(sadButton.className).not.toContain('bg-white/30')
  })
})
