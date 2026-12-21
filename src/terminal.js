import { profile, sections, studies } from './content.js';

export function mountTerminal(root, navigate, actions = {}) {
  const output = root.querySelector('.terminal-output');
  const input = root.querySelector('input');
  const history = [];
  let cursor = 0;

  function line(text, kind = 'response') {
    const p = document.createElement('div');
    p.className = 'terminal-line ' + kind;
    p.textContent = text;
    output.append(p);
    output.scrollTop = output.scrollHeight;
  }

  const commands = {
    help: () => 'Commands: help, about, projects, skills, location, sections, 3d, room, theme <copper|cyber|emerald>, open <section>, clear',
    about: () => profile.name + ' — ' + profile.role + '. Interests include programming, multimedia and visual design.',
    projects: () => studies.map(s => s.title + ' (' + s.category + ')').join('\n'),
    skills: () => 'Programming: HTML, CSS, JavaScript, Python\nCreative practice: multimedia production, visual design, camera operation, visual documentation.',
    location: () => profile.location,
    sections: () => sections.map(s => s[0]).join(' · '),
    '3d': () => 'Interactive 3D modules:\n• Spatial ambient polyhedron backdrop (scroll & cursor reactive)\n• Hero RP Emblem (drag, zoom, Copper/Obsidian/Holo materials)\n• Skills 3D Constellation (drag & click nodes)\n• Live Diorama Preview & Full 3D Studio Bedroom (first/third person)',
  };

  line('Rama Studio / interactive 3D console', 'accent');
  line('Type help to see portfolio & 3D control commands.');

  root.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = '';
    if (!raw) return;
    history.push(raw);
    cursor = history.length;
    line('› ' + raw, 'command');
    const [command, ...args] = raw.toLowerCase().split(/\s+/);

    if (command === 'clear') { output.replaceChildren(); return; }
    if (command === 'room') {
      line('Launching 3D Interactive Bedroom...');
      actions.openRoom?.();
      return;
    }
    if (command === 'theme') {
      const target = args[0];
      if (['copper', 'cyber', 'emerald'].includes(target)) {
        actions.setTheme?.(target);
        line('Switched 3D studio mood to ' + target + '.', 'accent');
      } else {
        line('Usage: theme <copper|cyber|emerald>', 'error');
      }
      return;
    }
    if (command === 'open') {
      const section = sections.find(([id, label]) => id === args.join(' ') || label.toLowerCase() === args.join(' '));
      if (section) { line('Opening ' + section[1] + '.'); navigate(section[0]); }
      else line('Section not found. Type sections for the index.', 'error');
    } else if (Object.hasOwn(commands, command)) {
      line(commands[command]());
    } else {
      line('Unknown command. Type help for available commands.', 'error');
    }
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      cursor = Math.max(0, Math.min(history.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] || '';
    }
  });
}
