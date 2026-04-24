import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GenerateButton } from '@/app/components/GenerateButton'

describe('GenerateButton', () => {
  it('renders "Generate Playlist" when not loading', () => {
    render(<GenerateButton disabled={false} loading={false} onClick={jest.fn()} />)
    expect(screen.getByText('Generate Playlist')).toBeInTheDocument()
  })

  it('renders loading text when loading is true', () => {
    render(<GenerateButton disabled={false} loading={true} onClick={jest.fn()} />)
    expect(screen.getByText(/finding tracks/i)).toBeInTheDocument()
  })

  it('is disabled when disabled prop is true', () => {
    render(<GenerateButton disabled={true} loading={false} onClick={jest.fn()} />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('is disabled when loading is true', () => {
    render(<GenerateButton disabled={false} loading={true} onClick={jest.fn()} />)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('calls onClick when clicked and not disabled', async () => {
    const onClick = jest.fn()
    render(<GenerateButton disabled={false} loading={false} onClick={onClick} />)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', async () => {
    const onClick = jest.fn()
    render(<GenerateButton disabled={true} loading={false} onClick={onClick} />)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})
