// The only part of the table game the home page loads up front: a "Play" control beside Sound, and the
// #play address that shared results link to. The game itself is fetched when somebody asks for it.
export function mountPlay(ctx) {
  const row = document.querySelector('.foot__ctl');
  if (!row) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ctl';
  button.id = 'play';
  button.textContent = 'Play';
  button.setAttribute('aria-label', 'Play the table game');
  row.prepend(button);

  let game = null, loading = false;
  async function open() {
    if (loading) return;
    loading = true;
    try {
      await ctx.ensureAllBalls?.();
      game ||= (await import('./ui.js')).createGame(ctx);
      game.open(button);
    } catch (err) {
      console.error(err);
      button.textContent = 'Play: could not load, try again';
      game = null;
    }
    loading = false;
  }
  button.addEventListener('click', open);
  const fromAddress = () => { if (location.hash === '#play') open(); };
  window.addEventListener('hashchange', fromAddress);
  fromAddress();
}
