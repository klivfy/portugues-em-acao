// Clicar no ícone da extensão abre o jogo em uma aba.
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL('index.html') });
});
