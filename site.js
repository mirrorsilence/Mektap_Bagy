const workspace = document.querySelector('.workspace');
const dialog = document.querySelector('.workspace-dialog');
const expand = workspace.querySelector('[data-expand]');
const home = workspace.parentElement;
const placeholder = document.createElement('div');
placeholder.setAttribute('aria-hidden', 'true');

expand.addEventListener('click', () => {
  if (dialog.open) {
    dialog.close();
    return;
  }
  placeholder.style.height = workspace.getBoundingClientRect().height + 'px';
  home.insertBefore(placeholder, workspace);
  dialog.showModal();
  dialog.append(workspace);
  expand.textContent = 'Жабу ×';
  expand.focus({preventScroll:true});
});

dialog.addEventListener('close', () => {
  placeholder.replaceWith(workspace);
  expand.textContent = 'Кеңейту ⤢';
  expand.focus({preventScroll:true});
});
