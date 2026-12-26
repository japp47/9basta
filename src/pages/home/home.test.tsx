import { screen, within } from '@testing-library/react';
import { NAME_MAX_LENGTH } from '@/constants/catalog';
import { readJoinDraft, toJoinDraft } from '@/features/klub/joinDraft';
import { NAME_MAX } from '@/features/klub/schemas';
import { renderRoute } from '@/test/renderRoute';
import { SCENES } from './scenes';
import { letterSize } from './letterSize';

function section(name: string | RegExp) {
  return within(screen.getByRole('region', { name }));
}

describe('home page', () => {
  it('opens the bag shown in each scene, set up the same way', async () => {
    renderRoute('/');
    await screen.findByRole('heading', { name: /every scene/i });
    for (const scene of SCENES) {
      expect(section(/every scene/i).getByRole('link', { name: new RegExp(scene.title) })).toHaveAttribute('href', scene.to);
    }
    expect(SCENES.map((scene) => scene.to)).toContain('/bags/core-22l?colour=stone&patch=del');
  });

  it('carries the bag designed here into the builder', async () => {
    const { user } = renderRoute('/');
    await screen.findByRole('heading', { name: /your bag/i });
    const make = section(/your bag/i);
    await user.type(make.getByLabelText('Name to embroider'), 'asha!');
    await user.click(make.getByRole('button', { name: 'Let Gathri pick' }));
    expect(make.getByRole('status')).toHaveTextContent('Kanpur patch is for home');
    expect(make.getByRole('radio', { name: 'Neem' })).toBeChecked();
    expect(make.getByRole('link', { name: 'Continue in the builder' })).toHaveAttribute('href', '/bags/core-22l?colour=neem&patch=knp&name=ASHA&addon=');
  });

  it('opens with one thing to do for each bag, and says the headline as one line', async () => {
    const { user } = renderRoute('/');
    const hero = within(await screen.findByRole('region', { name: 'Backpacks for backbenchers.' }));
    expect(hero.getByRole('link', { name: 'Join the waitlist' })).toHaveAttribute('href', '/#waitlist');
    await user.click(hero.getByRole('radio', { name: 'Core 22L' }));
    expect(hero.getAllByRole('link')).toHaveLength(1);
  });

  it('presses charms into the Jaali, three at most', async () => {
    const { user } = renderRoute('/');
    await screen.findByRole('heading', { name: /your chai/i });
    const charms = section(/your chai/i);
    await user.click(charms.getByRole('checkbox', { name: 'Rocket' }));
    expect(charms.getByRole('checkbox', { name: 'Rocket' })).toBeChecked();
    expect(charms.getAllByRole('checkbox', { checked: true })).toHaveLength(3);
  });

  it('writes the name on the slip and hands it to the join form, not to the address', async () => {
    const { user, router } = renderRoute('/');
    await screen.findByRole('heading', { name: /roll number/i });
    const klub = section(/roll number/i);
    await user.type(klub.getByLabelText('Your name'), 'Asha Verma');
    expect(klub.getByText('Asha Verma')).toBeInTheDocument();
    await user.click(klub.getByRole('button', { name: 'Get my roll number' }));
    expect(await screen.findByLabelText('Your name or @handle')).toHaveValue('Asha Verma');
    expect(router.state.location.pathname + router.state.location.search + router.state.location.hash).toBe('/klub#join');
  });
});

describe('join draft', () => {
  it('ignores router state that is not a name it wrote', () => {
    for (const state of [null, 'Asha', { joinName: 7 }, { joinName: 'x'.repeat(NAME_MAX + 1) }]) expect(readJoinDraft(state)).toBe('');
    expect(readJoinDraft(toJoinDraft('  Asha '))).toBe('Asha');
  });
});

describe('name on the stage', () => {
  it('shrinks as the name grows, so the longest one still fits', () => {
    const size = (word: string) => Number.parseFloat(letterSize(word));
    expect(size('ASHA')).toBeGreaterThan(size('JAPPREET'));
    expect(size('W'.repeat(NAME_MAX_LENGTH)) * NAME_MAX_LENGTH * 1.14).toBeLessThanOrEqual(100);
  });
});
