import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GenreTags } from '@/app/components/GenreTags'

describe('GenreTags', () => {
  it('renders all 18 genre tags', () => {
    render(<GenreTags selected={[]} onToggle={jest.fn()} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(18)
  })

  it('calls onToggle with the genre when a tag is clicked', async () => {
    const onToggle = jest.fn()
    render(<GenreTags selected={[]} onToggle={onToggle} />)
    await userEvent.click(screen.getByText('pop'))
    expect(onToggle).toHaveBeenCalledWith('pop')
  })

  it('disables unselected tags when 2 are already selected', () => {
    render(<GenreTags selected={['pop', 'jazz']} onToggle={jest.fn()} />)
    const rockButton = screen.getByText('rock')
    expect(rockButton).toBeDisabled()
  })

  it('does not disable already-selected tags when 2 are selected', () => {
    render(<GenreTags selected={['pop', 'jazz']} onToggle={jest.fn()} />)
    expect(screen.getByText('pop')).not.toBeDisabled()
    expect(screen.getByText('jazz')).not.toBeDisabled()
  })

  it('applies selected styling to selected genres', () => {
    render(<GenreTags selected={['pop']} onToggle={jest.fn()} />)
    const popButton = screen.getByText('pop')
    expect(popButton.className).toContain('bg-white')
    expect(popButton.className).toContain('text-[#6C63FF]')
  })
})
