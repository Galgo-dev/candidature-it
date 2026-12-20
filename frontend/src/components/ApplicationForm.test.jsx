import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ApplicationForm from './ApplicationForm.jsx'

// Sans `globals: true`, Testing Library ne nettoie pas le DOM tout seul.
afterEach(cleanup)

const companies = [
  { id: 7, name: 'Acme' },
  { id: 9, name: 'Globex' },
]

const save = (user) => user.click(screen.getByRole('button', { name: 'Enregistrer' }))

describe('ApplicationForm : création', () => {
  it('envoie un corps conforme au contrat : nombres, stack normalisée, champs vides en null', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    const user = userEvent.setup()
    render(<ApplicationForm companies={companies} onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Intitulé du poste'), 'Dev React')
    await user.selectOptions(screen.getByLabelText('Entreprise'), 'Globex')
    await user.selectOptions(screen.getByLabelText('Contrat'), 'Freelance')
    await user.type(screen.getByLabelText(/^Stack/), ' React,  Node.js , ,TypeScript')
    await user.type(screen.getByLabelText(/^Salaire minimum/), '45')
    await user.type(screen.getByLabelText('Date de relance'), '2026-02-01')
    await save(user)

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      company_id: 9,
      title: 'Dev React',
      job_url: null,
      source: 'linkedin',
      contract: 'freelance',
      remote: null,
      stack: ['react', 'node.js', 'typescript'],
      salary_min: 45,
      salary_max: null,
      status: 'a_postuler',
      applied_at: null,
      next_action_at: '2026-02-01',
      notes: null,
    })
  })

  it('n’envoie rien sans intitulé ni entreprise (champs requis)', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<ApplicationForm companies={companies} onSubmit={onSubmit} />)

    await save(user)
    await user.type(screen.getByLabelText('Intitulé du poste'), 'Dev React')
    await save(user)

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('une stack vide part en tableau vide', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    const user = userEvent.setup()
    render(<ApplicationForm companies={companies} onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Intitulé du poste'), 'Dev')
    await user.selectOptions(screen.getByLabelText('Entreprise'), 'Acme')
    await save(user)

    expect(onSubmit.mock.calls[0][0]).toMatchObject({ company_id: 7, stack: [] })
  })
})

describe('ApplicationForm : édition', () => {
  const application = {
    id: 3,
    user_id: 1,
    company_id: 7,
    company: companies[0],
    title: 'Dev full-stack',
    job_url: 'https://example.com/offre',
    source: 'apec',
    contract: 'cdd',
    remote: 'hybride',
    stack: ['react', 'node'],
    salary_min: 40,
    salary_max: 50,
    status: 'entretien',
    applied_at: '2026-01-10',
    next_action_at: null,
    notes: null,
  }

  it('préremplit les champs depuis la candidature', () => {
    render(<ApplicationForm application={application} companies={companies} onSubmit={vi.fn()} />)

    expect(screen.getByLabelText('Intitulé du poste')).toHaveValue('Dev full-stack')
    expect(screen.getByLabelText('Entreprise')).toHaveDisplayValue('Acme')
    expect(screen.getByLabelText('Source')).toHaveDisplayValue('Apec')
    expect(screen.getByLabelText('Télétravail')).toHaveDisplayValue('Hybride')
    expect(screen.getByLabelText(/^Stack/)).toHaveValue('react, node')
    expect(screen.getByLabelText(/^Salaire maximum/)).toHaveValue(50)
    expect(screen.getByLabelText('Statut')).toHaveDisplayValue('Entretien')
    expect(screen.getByLabelText('Date de candidature')).toHaveValue('2026-01-10')
    expect(screen.getByLabelText('Date de relance')).toHaveValue('')
  })

  it('renvoie la candidature modifiée, sans id ni champs hors formulaire', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    const user = userEvent.setup()
    render(<ApplicationForm application={application} companies={companies} onSubmit={onSubmit} />)

    await user.selectOptions(screen.getByLabelText('Statut'), 'Offre')
    await user.type(screen.getByLabelText(/^Stack/), ', Vue')
    await save(user)

    expect(onSubmit).toHaveBeenCalledWith({
      company_id: 7,
      title: 'Dev full-stack',
      job_url: 'https://example.com/offre',
      source: 'apec',
      contract: 'cdd',
      remote: 'hybride',
      stack: ['react', 'node', 'vue'],
      salary_min: 40,
      salary_max: 50,
      status: 'offre',
      applied_at: '2026-01-10',
      next_action_at: null,
      notes: null,
    })
  })

  it('affiche les erreurs de l’API sous les champs et le message général', async () => {
    const onSubmit = vi.fn().mockRejectedValue({
      response: {
        status: 400,
        data: {
          message: 'Données invalides',
          details: [{ field: 'salary_max', message: 'Le salaire maximum doit être supérieur ou égal au minimum' }],
        },
      },
    })
    const user = userEvent.setup()
    render(<ApplicationForm application={application} companies={companies} onSubmit={onSubmit} />)

    await save(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Données invalides')
    const max = screen.getByLabelText(/^Salaire maximum/)
    expect(max).toBeInvalid()
    expect(max).toHaveAccessibleDescription('Le salaire maximum doit être supérieur ou égal au minimum')
    expect(screen.getByLabelText('Intitulé du poste')).toHaveValue('Dev full-stack')
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeEnabled()
  })
})
