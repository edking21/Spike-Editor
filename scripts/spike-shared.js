(function (global) {
    'use strict';

    function escapeHtml(value) {
        return String(value ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;');
    }

    function copyTextToClipboard(text) {
        const content = String(text ?? '');
        return Promise.resolve(fallbackCopyTextToClipboard(content));
    }

    function fallbackCopyTextToClipboard(text) {
        const field = document.createElement('textarea');
        field.value = String(text ?? '');
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        field.style.pointerEvents = 'none';
        document.body.appendChild(field);

        field.focus();
        field.select();
        field.setSelectionRange(0, field.value.length);

        let succeeded = false;
        try {
            succeeded = document.execCommand('copy');
        } catch {
            succeeded = false;
        }

        field.remove();
        return succeeded;
    }

    const ICON_MOTORS = [
        '<svg xmlns="http://www.w3.org/2000/svg"',
        ' viewBox="0 0 24 24"',
        ' width="18" height="18"',
        ' aria-hidden="true"',
        ' style="display:block;">',
        ' <circle cx="12" cy="12" r="10.5" fill="#fff7fd" stroke="#4c14c4" stroke-width="1.5"/>',
        ' <circle cx="8" cy="8" r="2.35" fill="#4c14c4"/>',
        ' <circle cx="16" cy="8" r="2.35" fill="#4c14c4"/>',
        ' <circle cx="8" cy="16" r="2.35" fill="#4c14c4"/>',
        ' <circle cx="16" cy="16" r="2.35" fill="#4c14c4"/>',
        ' <rect x="11" y="8.5" width="2" height="7" rx="1" fill="#4c14c4"/>',
        ' <rect x="8.5" y="11" width="7" height="2" rx="1" fill="#4c14c4"/>',
        '</svg>'
    ].join('');

    const ICON_MOVEMENT = [
        '<svg xmlns="http://www.w3.org/2000/svg"',
        ' viewBox="0 0 24 24"',
        ' width="18" height="18"',
        ' aria-hidden="true"',
        ' style="display:block;">',
        ' <circle cx="12" cy="12" r="10.5" fill="#fff7fd" stroke="#c41496" stroke-width="1.5"/>',
        ' <circle cx="8" cy="8" r="2.35" fill="#c41496"/>',
        ' <circle cx="16" cy="8" r="2.35" fill="#c41496"/>',
        ' <circle cx="8" cy="16" r="2.35" fill="#c41496"/>',
        ' <circle cx="16" cy="16" r="2.35" fill="#c41496"/>',
        ' <rect x="11" y="8.5" width="2" height="7" rx="1" fill="#c41496"/>',
        ' <rect x="8.5" y="11" width="7" height="2" rx="1" fill="#c41496"/>',
        '</svg>'
    ].join('');

    const ICON_COLOR_SENSOR = [
        '<svg xmlns="http://www.w3.org/2000/svg"',
        ' viewBox="0 0 24 24"',
        ' width="18" height="18"',
        ' aria-hidden="true"',
        ' style="display:block;">',
        ' <rect x="1.5" y="1.5" width="21" height="21" rx="4" fill="#ffffff" stroke="#c9a300" stroke-width="1.5"/>',
        ' <circle cx="12" cy="12" r="6.25" fill="none" stroke="#c9a300" stroke-width="1.5"/>',
        ' <circle cx="12" cy="12" r="4.1" fill="#c9a300"/>',
        '</svg>'
    ].join('');

    const ICON_FORCE_SENSOR = [
        '<svg xmlns="http://www.w3.org/2000/svg"',
        ' viewBox="0 0 24 24"',
        ' width="18" height="18"',
        ' aria-hidden="true"',
        ' style="display:block;">',
        ' <rect x="1.5" y="1.5" width="21" height="21" rx="4" fill="#ffffff" stroke="#c9a300" stroke-width="1.5"/>',
        ' <rect x="4" y="10" width="5.8" height="4" rx="2" fill="#c9a300"/>',
        ' <rect x="14.2" y="10" width="5.8" height="4" rx="2" fill="#c9a300"/>',
        ' <circle cx="12" cy="12" r="4.6" fill="#c9a300"/>',
        ' <rect x="11.3" y="9.2" width="1.4" height="5.6" rx="0.7" fill="#ffffff"/>',
        ' <rect x="9.2" y="11.3" width="5.6" height="1.4" rx="0.7" fill="#ffffff"/>',
        '</svg>'
    ].join('');

    const ICON_DISTANCE_SENSOR = [
        '<svg xmlns="http://www.w3.org/2000/svg"',
        ' viewBox="0 0 24 24"',
        ' width="18" height="18"',
        ' aria-hidden="true"',
        ' style="display:block;">',
        ' <rect x="1.5" y="3" width="21" height="18" rx="4" fill="#ffffff" stroke="#c9a300" stroke-width="1.5"/>',
        ' <circle cx="7" cy="12" r="3.2" fill="none" stroke="#c9a300" stroke-width="1.2"/>',
        ' <circle cx="7" cy="12" r="2" fill="#c9a300"/>',
        ' <circle cx="17" cy="12" r="3.2" fill="none" stroke="#c9a300" stroke-width="1.2"/>',
        ' <circle cx="17" cy="12" r="2" fill="#c9a300"/>',
        '</svg>'
    ].join('');

    const ICON_HEX_POINTS= '20,0 60,0 80,30 60,60 20,60 0,30';

    const ICON_HEX = [
        '<svg xmlns="http://www.w3.org/2000/svg"',
        ' viewBox="0 0 80 60"',
        ' width="30" height="16"',
        ' aria-hidden="true"',
        ' style="transform: translateY(1px);">',
        `<polygon points="${ICON_HEX_POINTS}"`,
        ' fill="#8e7665" transform="rotate(0 0 0)"/>',
        '</svg>'
    ].join('');

    const ui = {
        toggleMobileMenu() { document.body.classList.toggle('mobile-menu-open'); },
        closeMobileMenu() { document.body.classList.remove('mobile-menu-open'); },
        searchCurrentPage() {
            const query = prompt('Search this page:');
            if (!query) return;
            const found = window.find(query, false, false, true, false, false, false);
            if (!found) alert(`No matches found for "${query}".`);
        },
        toggleDropdown(dropdownId, event) {
            if (event) event.stopPropagation();
            const dropdown = document.getElementById(dropdownId);
            if (!dropdown) return;
            const expanded = dropdown.classList.toggle('open');
            const btn = dropdown.querySelector('.menu-dropdown-toggle');
            if (btn) btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        },
        closeDropdown(dropdownId) {
            const dropdown = document.getElementById(dropdownId);
            if (!dropdown) return;
            dropdown.classList.remove('open');
            const btn = dropdown.querySelector('.menu-dropdown-toggle');
            if (btn) btn.setAttribute('aria-expanded', 'false');
        }
    };

    function bootstrapPage(options = {}) {
        const {
            dropdownId,
            toggleDropdownFnName,
            closeDropdownFnName
        } = options;

        // Expose common menu/search handlers for existing inline onclick hooks.
        global.toggleMobileMenu = () => ui.toggleMobileMenu();
        global.closeMobileMenu = () => ui.closeMobileMenu();
        global.searchCurrentPage = () => ui.searchCurrentPage();

        if (dropdownId && toggleDropdownFnName) {
            global[toggleDropdownFnName] = (event) => ui.toggleDropdown(dropdownId, event);
        }

        if (dropdownId && closeDropdownFnName) {
            global[closeDropdownFnName] = () => ui.closeDropdown(dropdownId);
        }

        return { ui, renderers, snippetData, colorUtils };
    }

    const colorUtils = {
        emojiByGroupId: {
            1: { label: 'Motors', className: 'blue-circle', bubbleLabel: 'Blue Motors bubble' },
            2: { label: 'Movement', className: 'pink-circle', bubbleLabel: 'Pink Movement bubble' },
            3: { label: 'Light', className: 'purple-circle', bubbleLabel: 'Purple Light bubble' },
            4: { label: 'Sound', className: 'light-purple-circle', bubbleLabel: 'Light Purple Sound bubble' },
            5: { label: 'Events', className: 'yellow-circle', bubbleLabel: 'Yellow Events bubble' },
            6: { label: 'Control', className: 'dark-yellow-circle', bubbleLabel: 'Dark Yellow Control bubble' },
            7: { label: 'Function Sensors', className: 'light-blue-circle', bubbleLabel: 'Light Blue Function Sensors bubble' },
            8: { label: 'Operators', className: 'green-circle', bubbleLabel: 'Green Operators bubble' },
            9: { label: 'Variables', className: 'orange-circle', bubbleLabel: 'Orange Variables bubble' },
            10: { label: 'More Motors', className: 'blue-circle', bubbleLabel: 'Blue More Motors bubble' },
            11: { label: 'More Movement', className: 'pink-circle', bubbleLabel: 'Pink More Movement bubble' },
            12: { label: 'Getting Started', className: 'red-circle', bubbleLabel: 'Red Getting Started bubble' },
            30: { label: 'More Robot Shuffle', className: 'blue-circle', bubbleLabel: 'Blue Robot Shuffle bubble' },
            31: { label: 'More Garage', className: 'pink-circle', bubbleLabel: 'Pink Garage bubble' },
            32: { label: 'More Hay Bale', className: 'green-circle', bubbleLabel: 'Green Hay Bale bubble' },
            33: { label: 'More Sensors', className: 'orange-circle', bubbleLabel: 'Orange Sensors bubble' },
            34: { label: 'Figures ', className: 'purple-circle', bubbleLabel: 'Purple Figures bubble' },
            35: { label: 'More Maze', className: 'orange-circle', bubbleLabel: 'Orange Maze bubble' },
            36: { label: 'More Follower', className: 'orange-circle', bubbleLabel: 'Orange Follower bubble' },
            37: { label: 'Condition Sensors', className: 'light-blue-circle', bubbleLabel: 'Light Blue Condition Sensors bubble' }
        },
        getEmojiButton(groupId, overrides = {}) {
            const base = this.emojiByGroupId[groupId] || {};
            return {
                id: Number(groupId),
                label: overrides.label || base.label || String(groupId),
                bubbleLabel: overrides.bubbleLabel || base.bubbleLabel || '',
                className: overrides.className || base.className || ''
            };
        },
        getEmojiButtons(groupIds, overridesById = {}) {
            return (groupIds || []).map((id) => this.getEmojiButton(id, overridesById[id] || {}));
        },
        getTextColorForBackground(backgroundColor) {
            if (typeof backgroundColor !== 'string') return '#ffffff';

            const value = backgroundColor.trim();
            const hexMatch = value.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
            if (!hexMatch) return '#ffffff';

            let hex = hexMatch[1];
            if (hex.length === 3) {
                hex = hex.split('').map((c) => c + c).join('');
            }

            // Keep Control category text white for readability on dark yellow.
            if (hex.toLowerCase() === 'daa520') return '#ffffff';

            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);
            const luminance = ((0.299 * r) + (0.587 * g) + (0.114 * b)) / 255;

            return luminance > 0.6 ? '#000000' : '#ffffff';
        },
        applySnippetTextColor(snippets) {
            return (snippets || []).map((snippet) => ({
                ...snippet,
                textColor: snippet?.textColor || this.getTextColorForBackground(snippet?.color)
            }));
        }
    };

    function showChallengeImage(imagePath, imageLabel) {
        let modal = document.getElementById('challenge-image-modal');

        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'challenge-image-modal';
            modal.className = 'figure-modal-backdrop';
            modal.setAttribute('aria-label', 'Challenge image');

            const panel = document.createElement('div');
            panel.className = 'figure-panel';
            panel.setAttribute('role', 'dialog');
            panel.setAttribute('aria-modal', 'true');
            panel.setAttribute('aria-label', 'Challenge 1 figure');

            const closeButton = document.createElement('button');
            closeButton.type = 'button';
            closeButton.className = 'figure-close';
            closeButton.setAttribute('aria-label', 'Close challenge image');
            closeButton.title = 'Close challenge image';
            closeButton.textContent = 'X';
            closeButton.addEventListener('click', () => {
                modal.style.display = 'none';
            });

            const image = document.createElement('img');
            image.src = imagePath;
            image.alt = imageLabel;
            image.loading = 'eager';
            image.style.display = 'block';
            image.style.width = '100%';
            image.style.height = 'auto';

            panel.appendChild(closeButton);
            panel.appendChild(image);
            modal.appendChild(panel);
            modal.addEventListener('click', (event) => {
                if (event.target === modal) {
                    modal.style.display = 'none';
                }
            });
            document.body.appendChild(modal);
        }

        const image = modal.querySelector('img');
        if (image) {
            image.src = imagePath;
            image.alt = imageLabel;
        }
        modal.style.display = 'flex';
    }

    function showShortcutWindow() {
        let modal = document.getElementById('shortcut-help-modal');

        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'shortcut-help-modal';
            modal.className = 'figure-modal-backdrop';
            modal.setAttribute('aria-label', 'Shortcut help window');

            const panel = document.createElement('div');
            panel.className = 'figure-panel';
            panel.setAttribute('role', 'dialog');
            panel.setAttribute('aria-modal', 'true');
            panel.setAttribute('aria-label', 'Spike Editor shortcuts');
            panel.style.maxWidth = '700px';
            panel.style.maxHeight = '80vh';
            panel.style.overflowY = 'auto';

            const closeButton = document.createElement('button');
            closeButton.type = 'button';
            closeButton.className = 'figure-close';
            closeButton.setAttribute('aria-label', 'Close shortcut help');
            closeButton.title = 'Close shortcut help';
            closeButton.textContent = 'X';
            closeButton.addEventListener('click', () => {
                modal.style.display = 'none';
            });

            const title = document.createElement('h2');
            title.textContent = 'Spike Editor Shortcuts';

            const content = document.createElement('div');
            content.style.padding = '0 8px 8px';
            content.style.lineHeight = '1.6';
            content.innerHTML = `
                <h3>Scroll up and down</h3>
                <ul>
                    <li>Use the mouse scroll wheel to move up or down.</li>
                    <li>Scrolling happens in the window region occupied by the mouse at that moment.</li>
                </ul>
                <h3>Zoom in and out</h3>
                <ul>
                    <li>Hold the left Shift key while using the scroll wheel.</li>
                    <li>Scroll forward to zoom in and backward to zoom out.</li>
                    <li>The zoom applies to the window region where the mouse is currently located.</li>
                </ul>
            `;

            panel.appendChild(closeButton);
            panel.appendChild(title);
            panel.appendChild(content);
            modal.appendChild(panel);
            modal.addEventListener('click', (event) => {
                if (event.target === modal) {
                    modal.style.display = 'none';
                }
            });
            document.body.appendChild(modal);
        }

        modal.style.display = 'flex';
    }

    const renderers = {
        renderEmojiButtons({ containerId, buttons, onClickFnName }) {
            const host = document.getElementById(containerId);
            if (!host) return;
            host.textContent = '';

            const clickHandler = (typeof global[onClickFnName] === 'function') ? global[onClickFnName] : null;

            (buttons || []).forEach((b) => {
                const container = document.createElement('div');
                container.className = 'emoji-container';

                const button = document.createElement('button');
                button.type = 'button';
                button.classList.add('color-circle');

                String(b?.className || '')
                    .split(/\s+/)
                    .filter(Boolean)
                    .forEach((name) => button.classList.add(name));

                const id = Number(b?.id);
                button.addEventListener('click', () => {
                    document.querySelector('.sensor-quiz-frame')?.closeQuiz?.();
                    if (clickHandler && Number.isFinite(id)) {
                        clickHandler(id);
                    }
                });

                const label = document.createElement('div');
                label.className = 'emoji-label';
                label.textContent = String(b?.label || '');

                container.appendChild(button);
                container.appendChild(label);
                host.appendChild(container);
            });
        },
        renderSnippetButtons({ containerId, snippets }) {
            const host = document.getElementById(containerId);
            if (!host) return;

            const shown = new Set();

            const normalize = (v) =>
                String(v || '')
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, ' ')
                    .trim();

            const sectionRules = [
                { key: 'motors', label: 'Motors', match: ['motor', 'motors'] },
                { key: 'movement', label: 'Movement', match: ['move', 'movement'] },
                { key: 'light', label: 'Light', match: ['light'] },
                { key: 'sound', label: 'Sound', match: ['sound', 'beep', 'audio'] },
                { key: 'events', label: 'Events', match: ['ev', 'event', 'events', 'when'] },
                { key: 'control', label: 'Control', match: ['ctrl', 'control', 'repeat', 'forever'] },
                { key: 'condition-sensors', label: 'Condition Sensors', match: ['condition sensor', 'condition sensors'] },
                { key: 'function-sensors', label: 'Function Sensors', match: ['function sensor', 'function sensors'] },
                { key: 'sensors', label: 'Sensors', match: ['sensor', 'fn', 'distance', 'color'] },
                { key: 'operators', label: 'Operators', match: ['op', 'operator', 'operators'] },
                { key: 'variables', label: 'Variables', match: ['var', 'variable', 'variables'] },
                { key: 'moremotors', label: 'More Motors', match: ['more motors', 'moremotors'] },
                { key: 'moremovement', label: 'More Movement', match: ['more movement', 'moremovement'] },
                { key: 'gettingstarted', label: 'Getting Started', match: ['get', 'gettingstarted'] },
                { key: 'hay', label: 'Hay Bale', match: ['hay', 'hay bale'] },
                { key: 'round', label: 'Round the Garage', match: ['round', 'round the'] },
                { key: 'robot', label: 'Robot Shuffle', match: ['robot', 'robot shuffle'] },
                { key: 'figure', label: 'Figures', match: ['figure', 'figures'] },
                { key: 'follower', label: 'Follower', match: ['follower', 'line follower'] }
            ];

            function resolveSection(snippet) {
                const explicit = normalize(snippet?.section || snippet?.sectionLabel || snippet?.groupLabel);
                const id = normalize(snippet?.id);
                const idCompact = id.replace(/\s+/g, '');
                const text = normalize(snippet?.buttonText);

                // explicit section first
                if (explicit) {
                    const rule = sectionRules.find(r =>
                        normalize(r.label) === explicit || r.key === explicit.replace(/\s+/g, '')
                    );
                    if (rule) return rule;
                }

                // id prefix rules
                if (id.startsWith('motor')) return sectionRules.find(r => r.key === 'motors');
                if (id.startsWith('move')) return sectionRules.find(r => r.key === 'movement');
                if (id.startsWith('light')) return sectionRules.find(r => r.key === 'light');
                if (id.startsWith('sound')) return sectionRules.find(r => r.key === 'sound');
                if (id.startsWith('ev')) return sectionRules.find(r => r.key === 'events');
                if (id.startsWith('ctrl') || id.startsWith('control')) return sectionRules.find(r => r.key === 'control');
                if (id.startsWith('challenge') || id.startsWith('fn')) return sectionRules.find(r => r.key === 'sensors');
                if (id.startsWith('sensor') || id.startsWith('fn')) return sectionRules.find(r => r.key === 'sensors');
                if (id.startsWith('maze') || id.startsWith('fn')) return sectionRules.find(r => r.key === 'maze');
                if (id.startsWith('figure')) return sectionRules.find(r => r.key === 'figures');
                if (id.startsWith('op')) return sectionRules.find(r => r.key === 'operators');
                if (id.startsWith('var')) return sectionRules.find(r => r.key === 'variables');
                if (idCompact.startsWith('moremotors')) return sectionRules.find(r => r.key === 'moremotors');
                if (idCompact.startsWith('moremovement')) return sectionRules.find(r => r.key === 'moremovement');
                if (idCompact.startsWith('morehaybale')) return sectionRules.find(r => r.key === 'morehaybale');
                if (idCompact.startsWith('moresensors')) return sectionRules.find(r => r.key === 'moresensors');
                if (idCompact.startsWith('gettingstarted')) return sectionRules.find(r => r.key === 'gettingstarted');
                if (idCompact.startsWith('morefollower')) return sectionRules.find(r => r.key === 'morefollower');

                // fallback text match
                return sectionRules.find(rule =>
                    rule.match.some(token =>
                        text.startsWith(token) || text.includes(` ${token}`) || id.includes(token)
                    )
                );
            }

            host.textContent = '';

            (snippets || []).forEach((snippet) => {
                const section = resolveSection(snippet);
                if (section && !shown.has(section.key)) {
                    shown.add(section.key);

                    const sectionLabel = document.createElement('div');
                    sectionLabel.className = 'snippet-group-label';
                    sectionLabel.textContent = section.label;
                    host.appendChild(sectionLabel);
                }

                const snippetContainer = document.createElement('div');
                snippetContainer.className = 'snippet';

                const button = document.createElement('button');
                button.type = 'button';
                button.style.backgroundColor = String(snippet?.color || '#666');
                button.style.color = String(snippet?.textColor || '#fff');

                const emojiText = String(snippet?.emoji ?? '🧿');

                const label = document.createElement('span');
                label.className = 'label';
                const buttonText = String(snippet?.buttonText || '');
                if (buttonText.includes('<svg')) {
                    // label.style.whiteSpace = 'pre';
                    label.innerHTML = buttonText;
                } else {
                    label.textContent = buttonText;
                }

                button.addEventListener('click', () => {
                    if (snippet?.id === 'challenge1') {
                        copyTextToClipboard(snippet?.textPython || '');
                        return;
                    }
                    if (snippet?.id === 'challenge7') {
                        copyTextToClipboard(snippet?.textPython || '');
                        return;
                    }
                    if (snippet?.id === 'challenge2') {
                        showChallengeImage('./images/challenge-figures/Challenge 1 Figure.jpg', 'Challenge 1 Figure');
                        return;
                    }
                    if (snippet?.id === 'challenge4') {
                        showChallengeImage('./images/challenge-figures/Challenge 2 Figure.jpg', 'Challenge 2 Figure');
                        return;
                    }
                    if (snippet?.id === 'challenge6') {
                        showChallengeImage('./images/challenge-figures/Challenge 3 Figure.jpg', 'Challenge 3 Figure');
                        return;
                    }
                    if (snippet?.id === 'challenge8') {
                        showChallengeImage('./images/challenge-figures/Challenge 4 Figure.jpg', 'Challenge 4 Figure');
                        return;
                    }
                    if (snippet?.id === 'challenge9') {
                        const isLocal = global.location.protocol === 'file:' ||
                            ['localhost', '127.0.0.1', '[::1]'].includes(global.location.hostname);
                        const quizUrl = new URL(
                            isLocal ? './lessons/quiz.html' : 'https://edking21.github.io/Spike-Editor/lessons/quiz.html',
                            global.location.href
                        );
                        const quizOrigin = quizUrl.protocol === 'file:' ? 'null' : quizUrl.origin;
                        const quizFrame = document.createElement('iframe');
                        quizFrame.className = 'sensor-quiz-frame';
                        quizFrame.src = quizUrl.href;
                        quizFrame.title = 'SPIKE Prime Quiz';
                        const closeButton = document.createElement('button');
                        closeButton.className = 'sensor-quiz-close';
                        closeButton.type = 'button';
                        closeButton.textContent = 'Close quiz';
                        closeButton.setAttribute('aria-label', 'Close Sensors quiz');
                        let handleQuizClose;
                        const closeQuiz = () => {
                            if (handleQuizClose) {
                                global.removeEventListener('message', handleQuizClose);
                            }
                            quizFrame.remove();
                            closeButton.remove();
                        };
                        quizFrame.closeQuiz = closeQuiz;
                        closeButton.addEventListener('click', closeQuiz);
                        handleQuizClose = event => {
                            if (
                                event.source !== quizFrame.contentWindow ||
                                event.origin !== quizOrigin ||
                                event.data?.type !== 'spike-editor-close-quiz'
                            ) return;

                            closeQuiz();
                        };
                        global.addEventListener('message', handleQuizClose);
                        document.body.appendChild(quizFrame);
                        document.body.appendChild(closeButton);
                        return;
                    }
                    if (snippet?.id === 'challenge9x') {
                        if (typeof global.openFigureViewer === 'function') {
                            global.openFigureViewer();
                        }
                        return;
                    }
                    if (snippet?.id === 'challenge10') {
                        global.open(
                            'https://drive.google.com/file/d/1jt3YLkeeL5O5dNNb-lIlgCtRquZ-x4D5/view?usp=sharing',
                            '_blank',
                            'noopener'
                        );
                        return;
                    }
                    if (snippet?.id === 'challenge11') {
                        global.open(
                            'https://drive.google.com/file/d/1Fk8fPG2m05Hl3vh235q1dc6uUNQVE7TB/view?usp=sharing',
                            '_blank',
                            'noopener'
                        );
                        return;
                    }
                    if (snippet?.id === 'maze2') {
                        global.open(
                            'https://drive.google.com/file/d/13U_2Hi0Ede-2t_1YDBp1V6FfTQTGLKkP/view?usp=sharing',
                            '_blank',
                            'noopener'
                        );
                        return;
                    }
                    if (snippet?.id === 'maze3') {
                        global.open(
                            'https://drive.google.com/file/d/1UWqMDHLphlWOVydZXToP7pRBcTdgI75y/view?usp=sharing',
                            '_blank',
                            'noopener'
                        );
                        return;
                    }
                    copyTextToClipboard(snippet?.textPython || '');
                });
                if (emojiText) {
                    const emoji = document.createElement('span');
                    emoji.className = 'emoji';
                    if (emojiText.includes('<svg')) {
                        emoji.innerHTML = emojiText;
                    } else {
                        emoji.textContent = emojiText;
                    }
                    button.appendChild(emoji);
                }
                button.appendChild(label);
                snippetContainer.appendChild(button);
                host.appendChild(snippetContainer);
            });
        }
    };

    function buildGettingStartedPython(title) {
        return `# ${title}
########################################################################
# 🤖 main
########################################################################
async def main():
    
    await light_matrix.write("Hi!")


########################################################################
########################################################################
########################################################################
# ☀️ initilize modules
########################################################################
import sys, motor_pair, motor, runloop, time
import color, color_sensor, distance_sensor, force_sensor
from hub import port, motion_sensor,button, light_matrix
from runloop import run, until
from time import sleep, sleep_ms

# Ports
motor_pair.pair(motor_pair.PAIR_1, port.C, port.D)
force_port = port.A
distance_port = port.B
color_port = port.F
arm_motor_port = port.E

# Constants
CM_TO_DEGREES = int(360/17.5)   # degrees_wheel_diameter:360 cm_wheel_circumference:17.5
INCHES_TO_DEGREES = int(360/6.89)   # degrees_wheel_diameter:360 inches_wheel_circumference:6.89
INCHES_TO_MILLIMETERS = int(25.4)   # 1 inch = 25.4 millimeters


########################################################################
# 🤖 wink one eye
########################################################################
def wink_one_eye(num_winks):
    if not isinstance(num_winks, (int, float)):
        raise ValueError("num_winks must be a number")
    if num_winks <= 0:
        raise ValueError("num_winks must be greater than 0")

    two_eyes_open = [
        0, 0, 0, 0, 0,
        0, 100, 0, 100, 0,
        0,0, 0,0, 0,
        100, 0, 0, 0, 100,
        0, 100, 100, 100, 0
    ]

    one_eye_open = [
        0, 0, 0, 0, 0,
        0, 100, 0, 0, 0,
        0,0, 0,0, 0,
        100, 0, 0, 0, 100,
        0, 100, 100, 100, 0
    ]
    
    for _ in range(int(num_winks)):
        light_matrix.show(two_eyes_open)
        sleep_ms(2000)
        light_matrix.show(one_eye_open)
        sleep_ms(200)


########################################################################
# 🤖 frowny face
########################################################################
def frowny_face():

    frown_face = [
        100, 100, 0, 100, 100,
        100, 100, 0, 100, 100,
        0, 0, 0, 0, 0,
        0, 100, 100, 100, 0,
        100, 0, 0, 0, 100
        ]
   
    light_matrix.show(frown_face)
    sleep_ms(2000)


########################################################################
# 🤖 turn_in_place_90
########################################################################
async def turn_in_place_90(direction):
    if direction not in ("left", "right"):
        raise ValueError("direction must be 'left' or 'right'")

    motion_sensor.reset_yaw(0)
    sleep_ms(100)

    if direction == "left":
        steering = -100
        target_reached = lambda: motion_sensor.tilt_angles()[0] >= 873
    else:  # direction == "right"
        steering = 100
        target_reached = lambda: motion_sensor.tilt_angles()[0] <= -873

    motor_pair.move(
        motor_pair.PAIR_1,
        steering,
        velocity=150
    )

    await until(target_reached)

    motor_pair.stop(motor_pair.PAIR_1, stop=motor.BRAKE)
    sleep_ms(500)


########################################################################
# 🤖 pivot_turn_90
########################################################################
async def pivot_turn_90(direction):
    if direction not in ("left", "right"):
        raise ValueError("direction must be 'left' or 'right'")

    motion_sensor.reset_yaw(0)
    sleep_ms(100)

    if direction == "left":
        steering = -50# right wheel forward, left wheel stopped
        target_reached = lambda: motion_sensor.tilt_angles()[0] >= 887
    else:# direction == "right"
        steering = 50# left wheel forward, right wheel stopped
        target_reached = lambda: motion_sensor.tilt_angles()[0] <= -887

    motor_pair.move(
        motor_pair.PAIR_1,
        steering,
        velocity=150
    )

    await until(target_reached)

    motor_pair.stop(motor_pair.PAIR_1, stop=motor.BRAKE)
    sleep_ms(500)


########################################################################
# ☀️ is the distance sensor seeing something close
########################################################################
def is_near(distance_threshold=200):  # 200 milimeters (7.874 inches)
    """
    Teacher tip:
        wait until the object is near
            await runloop.until(is_near) # pass the function itself
            or
            await runloop.until(lambda: is_near(10 * INCHES_TO_MILLIMETERS)) # is closer than 10 inches

        repeat until the object is near
            while not is_near(): # call the function to get True/False
            or
            while not is_near(100) # override the distance threshold

    Why:
        - wait until needs a function
        - repeat until needs a True/False result
    """
    if not isinstance(distance_threshold, (int, float)):
        raise ValueError("distance_threshold must be a number")
    if distance_threshold <= 0:
        raise ValueError("distance_threshold must be greater than 0")

    distance = distance_sensor.distance(distance_port)
    if distance == -1:
        print("Warning : distance sensor returned -1")
        return False
    print("Distance {:5.2f} cm {:6.2f} inches ".format(distance / 10, distance /25.4))
    return distance < distance_threshold


########################################################################
# 🛑 is the color sensor seeing expected color 
########################################################################
def is_color(expected_color=color.BLUE):
    """
    Teacher tip:
        wait until the color is blue
            await runloop.until(lambda: is_color(color.BLUE)) # pass the function itself

        repeat until the color is blue
            while not is_color(color.BLUE): # call the function to get True/False

    Why:
        - wait until needs a function
        - repeat until needs a True/False result
    """
    return color_sensor.color(color_port) == expected_color


########################################################################
# 🛑 is the color sensor seeing blue
########################################################################
def is_blue():
    """
    Teacher tip:
        wait until the color is blue
            await runloop.until(is_blue) # pass the function itself

        repeat until the color is blue
            while not is_blue(): # call the function to get True/False

    Why:
        - wait until needs a function
        - repeat until needs a True/False result
    """
    return color_sensor.color(color_port) == color.BLUE


########################################################################
# 🛑 is the force sensor pressed
########################################################################
def is_pressed():
    """
    Teacher tip:
        wait until the force sensor is pressed
            await runloop.until(is_pressed) # pass the function itself

        repeat until the force sensor is pressed
            while not is_pressed(): # call the function to get True/False

    Why:
        - wait until needs a function
        - repeat until needs a True/False result
    """
    return force_sensor.pressed(force_port)


########################################################################
# 🤖 line follower bang bang
########################################################################
async def line_follower_bang_bang():

    steering = 50              # set steering to 50 for line following 
    speed    = int(0.2 * 1100) # set speed to 20% of max speed
    sleep_milliseconds = 40    # sleep for 40 milliseconds between each check of the color sensor

    for i in range (100):      # run for 100 iterations (this number controls when to stop)

        if is_near():          # if hand wave stop moving for 2 seconds
            motor_pair.stop(motor_pair.PAIR_1)
            sleep_ms(2000)     # sleep 2000 milliseconds (2 seconds)

        if is_color():          # if on the line turn right
            motor_pair.move(motor_pair.PAIR_1, -steering, velocity=speed)
            sleep_ms(sleep_milliseconds)

        else:                  # if off the line turn left
            motor_pair.move(motor_pair.PAIR_1, steering, velocity=speed)
            sleep_ms(sleep_milliseconds)
        
    motor_pair.stop(motor_pair.PAIR_1)


run(main())
sys.exit()
`;
    }
    function buildGettingStartedLineFollowerDONOTUSE(title) {
        return `# ${title}
#########################################################################
# 🛻 main
#########################################################################
async def main():

    normal_speed = int(0.2 * 1100)
    slow_speed = int(0.1 * 1100)
    robot = LineFollow(target_light=70, speed=normal_speed, kp=6.5)

    for i in range(300): # number of times to repeat the loop
        if is_near(100): # is the stanchion within 10 cm
            await robot.stop_motors()
            while True:
                await runloop.until(lambda: not is_near(100))
                await runloop.until(lambda: bool(button.pressed(button.LEFT)))
                if not is_near(100):
                    break

        robot.speed = slow_speed if is_near(200) else normal_speed
        await robot.follow_line()
        sleep_ms(100)


##############################################################################
##############################################################################
##############################################################################
import sys, motor_pair, motor, runloop
import color, color_sensor, distance_sensor
from hub import port, button
from runloop import run, until
from time import sleep, sleep_ms

# Ports
motor_pair.pair(motor_pair.PAIR_1, port.C, port.D)
force_port = port.A
distance_port = port.B
color_port = port.F
arm_motor_port = port.E

# Constants
CM_TO_DEGREES = int(360/17.5)# degrees_wheel_diameter:360 cm_wheel_circumference:17.5
INCHES_TO_DEGREES = int(360/6.89)# degrees_wheel_diameter:360 inches_wheel_circumference:6.89
INCHES_TO_MILLIMETERS = int(25.4)# 1 inch = 25.4 millimeters

########################################################################
# ☀️ is the distance sensor seeing something close
########################################################################
def is_near(distance_threshold=200):# 200 milimeters (7.874 inches)
    distance = distance_sensor.distance(distance_port)
    if distance == -1:
        return False
    return distance < distance_threshold


##############################################################################
# 🚙Class LineFollow
######################################################
class LineFollow:
    """A robot that can follow a line.

    This robot uses a light sensor to see the edge between the dark and light and automatically steers
    the wheels to stay over the edge by adjusting the motor speeds.

    Attributes:
        target_light (int): The desired light intensity the robot tries to stay on.
            Defaults to 60.
        speed (int): How fast the robot moves.
            Defaults to 180.
        kp (float): Proportional gain for steering correction.
            Defaults to 6.8.

    Args:
        target_light (int): The desired light intensity the robot tries to stay on.
            Defaults to 60.
        speed (int): How fast the robot moves.
            Defaults to 180.
        kp (float): Proportional gain for steering correction.
            Defaults to 6.8.

    Example:
        Basic usage example:

            line_follower = LineFollow(target_light=60, speed=180, kp=6.8)

            # Parent code controls the loop
            for i in range(100):
                await line_follower.follow_line()

    Note:
        - Target_light is computed from half the difference between the value returned from the sensor when positioning over the light then over the dark.
        - Higher speeds are mostly for competition runs.
        - kp is the gain in a PID controller.
        """

    def __init__(self, target_light=60, speed=180, kp=6.8):
        self.target_light = target_light
        self.speed = speed
        self.kp = kp
        self.iteration = 0

    async def follow_line(self):
        """Execute one iteration of line following behavior.

        This method performs a single iteration of the line following control loop.
        It reads the light sensor value, calculates steering correction using proportional
        control, and adjusts motor speeds accordingly. The parent code is responsible
        for calling this method repeatedly in a loop.

        The control algorithm works by:
        1. Reading light reflection from the color sensor
        2. Calculating error as (target_light - current_light)
        3. Applying proportional gain (kp) to generate steering correction
        4. Adjusting left/right motor speeds based on correction

        Motor behavior:
        - Left motor (port C): Runs in reverse direction (-speed)
        - Right motor (port D): Runs in forward direction (+speed)
        - Steering correction added or subtracted from left, added or subtracted from right

        Returns:
            None: Executes one control iteration and returns.

        Raises:
            Usually no errors, but the robot might have problems if the motors or sensors stop working properly.

        Note:
            - Color sensor must be set to reflection mode before calling this method.
            - Parent code should call this method repeatedly in a loop for continuous line following
            - Each call performs one sensor reading and motor speed adjustment
            - Debug information is printed each iteration showing sensor readings and calculated motor speeds

        Example:
            # Parent code controls the loop
            line_follower = LineFollow(60, 180, 6.8)

            # Run for specific number of iterations
            for i in range(100):
                await line_follower.follow_line()
                await sleep_ms(100)# Add delay between iterations

            # Or run indefinitely
            while True:
                await line_follower.follow_line()
                await sleep_ms(100)
        """

        light_intensity = color_sensor.reflection(port.F) # pyright: ignore[reportUndefinedVariable]
        steering_correction = self.kp * (self.target_light - light_intensity)

        left_speed = self.speed + steering_correction
        right_speed = self.speed - steering_correction

        motor.run(port.C, -int(left_speed)) # pyright: ignore[reportUndefinedVariable]
        motor.run(port.D, int(right_speed)) # pyright: ignore[reportUndefinedVariable]

        self.debug_print(self.iteration, self.target_light, self.speed, self.kp, light_intensity,
                        steering_correction, left_speed, right_speed)

        self.iteration += 1

    def debug_print(self, iteration, target_light, speed, kp, light_intensity, steering_correction, left_speed, right_speed):
        """Debug printing utility"""
        print("Iteration: {:3d} | Target_Light: {:3d} | Speed: {:3d} | KP: {:6.2f} | Steering_Correction: {:6.2f} | Left_Speed: {:6.2f} | Right_Speed: {:6.2f}".format(
            iteration, target_light, speed, kp, light_intensity, steering_correction, left_speed, right_speed))


    async def stop_motors(self):
        """Stop both motors"""
        motor.stop(port.C) # pyright: ignore[reportUndefinedVariable]
        motor.stop(port.D) # pyright: ignore[reportUndefinedVariable]

runloop.run(main())
sys.exit()
`;
    }

    const snippetData = {
        1: {   // motors
            colorClass: 'motors-color',
            snippets: [
                {
                    id: 'motors1',
                    buttonText: 'Go shortest path to absolute 0 degees',     
                    emoji: ICON_MOTORS ,
                    color: '#0066FF',
                    textPython: ` 
    # Go shortest path to absolute 0 degrees at 20% speed 
    await motor.run_to_absolute_position(arm_motor_port, 0, int(20*1050),
        direction=motor.SHORTEST_PATH)
`
                },
                {
                    id: 'motors2',
                    buttonText: 'Go shortest path to absolute -50 degrees',     
                    emoji: ICON_MOTORS ,
                    color: '#0066FF',
                    textPython: ` 
    # Go shortest path to absolute -50 degrees at 20% speed 
    await motor.run_to_absolute_position(arm_motor_port, -50, int(20*1050),
        direction=motor.SHORTEST_PATH)
`
                }
            ]
        },
        2: {   // movement  
            colorClass: 'movement-color',
            snippets: [
                {
                    id: 'move1',
                    buttonText: 'move forward for 10 cm at 20% speed',
                    emoji: ICON_MOVEMENT,
                    color: '#FF69B4',
                    textPython: `await motor_pair.move_for_degrees(motor_pair.PAIR_1, 10 * CM_TO_DEGREES,
        0, velocity=int(.2 * 1100))
`
                },
                {
                    id: 'move2',
                    buttonText: 'start moving',
                    emoji: ICON_MOVEMENT,
                    color: '#FF69B4',
                    textPython: `       
    # start moving
    motor_pair.move(motor_pair.PAIR_1, 0, velocity=int(0.2 * 1100))
`
                },
                {
                    id: 'move3',
                    buttonText: 'turn in place 90 degrees',
                    emoji: ICON_MOVEMENT,
                    color: '#FF69B4',
                    textPython:`        
    # turn in place 90 degrees
    await turn_in_place_90("right")
`
                },
                {
                    id: 'move4',
                    buttonText: 'pivot turn 90 degrees',
                    emoji: ICON_MOVEMENT,
                    color: '#FF69B4',
                    textPython:`        
    # pivot_turn_90 degrees
    await pivot_turn_90("right")
`
                },
                {
                    id: 'move6',
                    buttonText: 'stop moving',
                    emoji: ICON_MOVEMENT,
                    color: '#FF69B4',
                    textPython: `       
    # stop moving
    motor_pair.stop(motor_pair.PAIR_1)
`
                }
            ]
        },
//         21: {  // movement hay bale
//             colorClass: 'movement-color',
//             snippets: [
//                 {
//                     id: 'move1',
//                     buttonText: 'move forward for 10 cm at 20% speed',
//                     emoji: ICON_MOVEMENT,
//                     color: '#FF69B4',
//                     textPython: `
//     # move forward for 10 cm at 20% speed    
//     await motor_pair.move_for_degrees(motor_pair.PAIR_1, 10 * int(360/17.5),
//             0, velocity=int(.2 * 1100))
// `
//                 },
//                 {
//                     id: 'move2',
//                     buttonText: 'start moving',
//                     emoji: ICON_MOVEMENT,
//                     color: '#FF69B4',
//                     textPython: `    
//     # start moving
//     motor_pair.move(motor_pair.PAIR_1, 0, velocity=int(0.2 * 1100))
// `
//                 },
//                 {
//                     id: 'move3',
//                     buttonText: 'turn in place 90 degrees',
//                     emoji: ICON_MOVEMENT,
//                     color: '#FF69B4',
//                     textPython: `    
//     # turn 90 degrees
//     await turn_90("right")
// `
//                 },
//                 {
//                     id: 'move6',
//                     buttonText: 'stop moving',
//                     emoji: ICON_MOVEMENT,
//                     color: '#FF69B4',
//                     textPython: `    
//     # stop moving
//     motor_pair.stop(motor_pair.PAIR_1)
// `
//                 }
//             ]
//         },
        3: {   // light 
            colorClass: 'light-color',
            snippets: [
                {
                    id: 'light1',
                    buttonText: 'Smiley Face',
                    emoji: '🧿',
                    color: '#8A2BE2',
                    textPython: `    
    # Smiley Face
    light_matrix.show_image(light_matrix.IMAGE_SMILE)
    sleep_ms(2000)
`
                },
                {
                    id: 'light2',
                    buttonText: 'Wink One Eye',
                    emoji: '🧿',
                    color: '#8A2BE2',
                    textPython: `
    # wink one eye
    wink_one_eye(2)
`
                },
                {
                    id: 'light3',
                    buttonText: 'Frowny Face',
                    emoji: '🧿',
                    color: '#8A2BE2',
                    textPython: `
    # Frowny Face
    frowny_face()
`
                },
                {
                    id: 'light4',
                    buttonText: 'Heart',
                    color: '#8A2BE2',
                    textPython: `
    # Heart
    light_matrix.show_image(light_matrix.IMAGE_HEART)
    sleep_ms(2000)
`
                }
            ]
        },
        4: {   // sound
            colorClass: 'sound-color',
            snippets: [
                {
                    id: 'sound1',
                    buttonText: 'play beep for 60 for 0.2 seconds',
                    emoji: '🔊',
                    color: '#a564e1',
                    textPython: `
    # play sound for 0.2 seconds
    await sound.beep(60, 200)`
                }
            ]
        },
        5: {   // events 
            colorClass: 'events-color',
            snippets: [
                {
                    id: 'event2',
                    buttonText: 'When program starts',
                    emoji: '',
                    color: '#FFD700',
                    textPython: `

########################################################################
# 🤖 Main 
########################################################################
async def main():

    # Connect two motors together so they work as a team
    motor_pair.pair(motor_pair.PAIR_1, port.C, port.D)

    # <Paste your code here>
`
                },
                {
                    id: 'event3',
                    buttonText: 'When closer than 10 cm',
                    emoji: ICON_DISTANCE_SENSOR,
                    color: '#FFD700',
                    textPython: `
    # When closer than
    while not is_near()`
                },
                {
                    id: 'event5',
                    buttonText: 'When left button pressed',
                    emoji: ICON_FORCE_SENSOR,
                    color: '#FFD700',
                    textPython: `
    while True:
        if button.pressed(button.LEFT):
            await when_left_button_pressed_lower_and_raise_the_arm()
            break
        sleep_ms(50)
`
                },
                {
                    id: 'event6',
                    buttonText: 'When right button pressed',
                    emoji: ICON_FORCE_SENSOR,
                    color: '#FFD700',
                    textPython: `
    while True:
        if button.pressed(button.RIGHT):
            await when_right_button_pressed_detect_blue_line()
            break
        sleep_ms(50)
`
                },
                {
                    id: 'event8',
                    buttonText: 'When color is blue',
                    emoji: ICON_COLOR_SENSOR,
                    color: '#FFD700',
                    textPython: `async def when_color_is_blue():
    while True:
        await runloop.until(lambda: color_sensor.color(color_port) == color.BLUE)
`
                },
                {
                    id: 'event9',
                    buttonText: 'Runloop.run',
                    emoji: ICON_COLOR_SENSOR,
                    color: '#FFD700',
                    textPython: `    runloop.run(when_color_is_black(), when_color_is_blue(), when_color_is_green())
`
                },
            ]
        },
        6: {   // control 
            colorClass: 'control-color',
            snippets: [
                {
                    id: 'control1',
                    buttonText: 'Wait 1 seconds',
                    emoji: '',
                    color: '#DAA520',
                    textPython: `    
    # sleep for 1 second
    sleep_ms(1000)
`
                },
                {
                    id: 'control2',
                    buttonText: 'Repeat 10',
                    emoji: '🧿',
                    color: '#DAA520',
                    textPython: `
    # Repeat 10 times
    for i in range(10):
         # <your code here>
`
                },
                {
                    id: 'control3',
                    buttonText: 'Forever',
                    emoji: '🧿',
                    color: '#DAA520',
                    textPython: `
    # Forever
    while True:
`
                },
                {
                    id: 'control4',
                    buttonText: `if    ${ICON_HEX} then`,
                    emoji: '',
                    color: '#DAA520',
                    textPython: `
        if # <your condition or function here>
`
                },
                {
                    id: 'control4a',
                    buttonText: `elif    ${ICON_HEX} then`,
                    emoji: '',
                    color: '#DAA520',
                    textPython: `
    elif # <your condition or function here>
`
                },
                {
                    id: 'control5',
                    buttonText: `wait until    ${ICON_HEX} `,
                    emoji: '',
                    color: '#DAA520',
                    textPython: `
    # wait until "wait here until a condition is true"
    await runloop.until (
        # <your condition sensor below this line> 
`
                },
                {
                    id: 'control6',
                    buttonText: `repeat until    ${ICON_HEX} `,
                    emoji: '',
                    color: '#DAA520',
                    textPython: `
    # repeat until "repeat the block while the function is false"
    while not ( 
        # <your function sensor below this line> 
`
                },
            ]
        },
        37: {   // condition sensors
            colorClass: 'sensors-color',
            snippets: [
                {
                    id: 'sensor1',
                    section: 'Condition Sensors',
                    buttonText: 'is blue (condition)',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `        is_blue)
           `
                },
                {
                    id: 'sensor2',
                    section: 'Condition Sensors',
                    buttonText: 'is pressed (condition)',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `        is_pressed)
           `
                },
                {
                    id: 'sensor3',
                    section: 'Condition Sensors',
                    buttonText: 'is near (condition)',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `        is_near) 
            `
                },
                {
                    id: 'sensor3a',
                    section: 'Condition Sensors',
                    buttonText: 'is near (condition) lambda',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `        lambda: (is_near(10 * INCHES_TO_MILLIMETERS))) # is closer than 10 inches
            `
                }
            ]
        },
        7: {   // function sensors
            colorClass: 'sensors-color',
            snippets: [
                {
                    id: 'sensor0',
                    section: 'Function Sensors',
                    buttonText: 'is color (color.BLUE)',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `is_color(color.BLUE):
            pass
           `
                },
                {
                    id: 'sensor4',
                    section: 'Function Sensors',
                    buttonText: 'is blue (function)',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `        is_blue()):
            pass  # remove this line after adding movement block
            # your movement block here
`
                },
                {
                    id: 'sensor5',
                    section: 'Function Sensors',
                    buttonText: 'is pressed (function)',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `        is_pressed()):
            pass  # remove this line after adding movement block
            # your movement block here`
                },
                {
                    id: 'sensor6',
                    section: 'Function Sensors',
                    buttonText: 'is near (function)',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `        is_near()):
            pass  # remove this line after adding movement block
            # your movement block here
        `
                },
                {
                    id: 'sensor7',
                    section: 'Function Sensors',
                    buttonText: 'relative position reset',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `
# Reset relative position to 0
motor.reset_relative_position(port.A, 0)`
                },
                {
                    id: 'sensor8',
                    section: 'Function Sensors',
                    buttonText: 'relative position (function)',
                    emoji: '🧿',
                    color: '#87CEEB',
                    textPython: `
(motor.relative_position(port.D) > 1000):
    # <Your code here>`
                }
            ]
        },
        8: {   // operators 
            colorClass: 'operators-color',
            snippets: [
                {
                    id: 'oper1',
                    buttonText: 'Operator Example',
                    emoji: '🧿',
                    color: '#32CD32',
                    textPython: `
    # Operator example
    a = 3
    b = 5
    result = a + b
`
                },
                {
                    id: 'oper2',
                    buttonText: 'Operator Example',
                    emoji: '🧿',
                    color: '#32CD32',
                    textPython: `
# Operator example
wheel_circumference = 17.5
degrees_in_a_circle = 360
CM_TO_DEGREES = int(degrees_in_a_circle / wheel_circumference)
print("CM_TO_DEGREES = ", CM_TO_DEGREES)
`
                },
                {
                    id: 'oper3',
                    buttonText: 'Operator Example',
                    emoji: '🧿',
                    color: '#32CD32',
                    textPython: `
    # Operator example
    a = 3
    b = 5
    result = a + b
`
                },
            ]
        },
        9: {   // variables 
            colorClass: 'variables-color',
            snippets: [
                {
                    id: 'var1',
                    buttonText: 'New Variable',
                    emoji: '🧿',
                    color: '#d8a22d',
                    textPython: `a = 0
`
               }
            ]
        },
        10: {   // More Motors
            colorClass: 'moremotors-color',
            snippets: [
                {
                    id: 'moremotors1',
                    buttonText: 'Run motor E at 50% power',
                    emoji: '🧿' ,
                    color: '#0066FF',
                    textPython: `motor.run(port.E, 550)`
                }
            ]
        },
        11: {   // More Movement
            colorClass: 'movement-color',
            snippets: [
                {
                    id: 'moremovement1',
                    buttonText: 'move backward for 10 rotations',
                    emoji: '🧿',
                    color: '#FF69B4',
                    textPython: `
# move backward for 10cm
await motor_pair.move_for_degrees(motor_pair.PAIR_1, 10 * 360, 180)`
                }
            ]
        },
        12: {   // Getting Started 
            colorClass: 'gettingstarted-color',
            snippets: [
                {
                    id: 'gettingstarted1',
                    buttonText: 'Training Camp Robot Shuffle Getting Started',
                    emoji: '🧿',
                    color: '#CC0000',
                    textPython: buildGettingStartedPython('Robot Shuffle')
                },
                {
                    id: 'gettingstarted2',
                    buttonText: 'Training Camp Round the Garage Getting Started',
                    emoji: '🧿',
                    color: '#CC0000',
                    textPython: buildGettingStartedPython('Round the Garage')
                },
                {
                    id: 'gettingstarted3',
                    buttonText: 'Training Camp Hay Bale Getting Started',
                    emoji: '🧿',
                    color: '#CC0000',
                    textPython: buildGettingStartedPython('Hay Bale')
                },
                {
                    id: 'gettingstarted4',
                    buttonText: 'Training Camp Sensors Getting Started',
                    emoji: '🧿',
                    color: '#CC0000',
                    textPython: buildGettingStartedPython('Sensors')
                },
                {
                    id: 'gettingstarted5',
                    buttonText: 'Training Camp Maze Runner Getting Started',
                    emoji: '🧿',
                    color: '#CC0000',
                    textPython: buildGettingStartedPython('Maze Runner')
                },
                {
                    id: 'gettingstarted6',
                    buttonText: 'Training Camp LineFollower Getting Started',
                    emoji: '🧿',
                    color: '#CC0000',
                    textPython: buildGettingStartedPython('LineFollower')
                }
            ]
        },
        30: {   // robot shuffle
            colorClass: 'challenge-color',
            snippets: [
                {
                    id: 'challenge1',
                    buttonText: 'Robot Shuffle Description',
                    emoji: '🧿',
                    color: '#0066FF',
                    textPython: `
    # 1. Move from the Start Line to Line 3, 62 cm from the Start Line, at 25% speed.

    # 2. Wait 2 seconds.

    # 3. Move to Line 2, 36 cm from the Start Line, at 50% speed.

    # 4. Move forward 40 cm to Line 4 at 75% speed.

    # 5. Wait 2 seconds.

    # 6. Move backwards at 50% speed and stop on line 2.

    # 7. Wait 2 seconds.

    # 8. Move backwards at 25% speed and stop on the Start Line.

    # 9. Display a smiley face.
`
                },
                {
                    id: 'challenge2',
                    buttonText: 'Robot Shuffle Figure',
                    emoji: '🧿',
                    color: '#0066FF',
                    textPython: `
test for figures
`
                },
            ]
        },
        31: {   // round the garage
            colorClass: 'challenge-color',
            snippets: [
                {
                    id: 'challenge3',
                    buttonText: 'Round the Garage Description',
                    emoji: '🧿',
                    color: '#FF69B4',
                    textPython: `
    # 1. A kit box will be placed in the center of a 4’ by 4’ table with raised sides.

    # 2. The kit box will be positioned such that the short sides of the box are closer 
    #    to the top and bottom of the table, and the long sides of the box are closer to 
    #    the left and right sides.

    # 3. A 12” by 12” square will be taped in the bottom right corner of the table and 
    #    serve as the starting point for the Driving Base.

    # 4. The Driving Base will start facing the bottom of the table.

    # 5. The Driving Base must be programmed to turn around the kit box in a clockwise 
    #    direction, and finish inside the 12” by 12” square, this time facing the top of the table.

    # 6. The Driving Base must demonstrate at least two different turns as it moves around the 
    #    kit box. It must also move backward along the side of the kit box at least once.

    # 7. Once the Driving Base is in the 12” by 12” square, the Hub should be programmed to 
    #    display a winking face, signifying the completion of the challenge.

 
    # Note: Both tires should finish inside the taped square. In addition, the Driving Base is not 
    #    allowed to touch the kit box or the sides of the table as it moves. Use the challenge figure 
    #    for help with the setup of this course.

`
                },
                {
                    id: 'challenge4',
                    buttonText: 'Round the Garage Figure',
                    emoji: '🧿',
                    color: '#FF69B4',
                    textPython: ``
                },
            ]
        },
        32: {   // hay bale
            colorClass: 'challenge-color',
            snippets: [
                {
                    id: 'challenge5',
                    buttonText: 'Hay Bale Description',
                    emoji: '🧿',
                    color: '#32CD32',
                    textPython: `
    # 1. The Driving Base is positioned so its tires are on the start line.

    # 2. The Driving Base moves forward and captures the first hay bale 40 cm away from the start line.

    # 3. The Driving Base waits 2 seconds.

    # 4. The Driving Base turns left and moves the first hay bale to the corral 20 cm from the center line.

    # 5. The Driving Base waits 2 seconds.

    # 6. The Driving Base returns to the center line.

    # 7. The Driving Base moves forward and captures the second hay bale 25 cm away from the first hay bale.

    # 8. The Driving Base waits 2 seconds.

    # 9. The Driving Base moves backward and places the second hay bale on the start line.

    # 10. The arm moves up, and the Hub displays a smiley face.

`
                },
                {
                    id: 'challenge6',
                    buttonText: 'Hay Bale Figure',
                    emoji: '🧿',
                    color: '#32CD32',
                    textPython: ``
                },
            ]
        },
        33: {   // sensor
            colorClass: 'challenge-color',
            snippets: [
                {
                    id: 'challenge7',
                    buttonText: 'Sensors Description',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: `
    # 1. The Driving Base tires are placed in the center of a 12” by 12” taped square 
    #    at the bottom right corner of a 4’ by 4’ table surrounded by walls.

    # 2. The Driving Base moves forward toward the top wall of the table. When the force 
    #    sensor is pressed, the Driving Base moves backward 6”, then waits for 2 seconds.

    # 3. The Driving Base then turns left 90 degrees and moves forward until it is 10” 
    #    from the left wall of the table.

    # 4. The Driving Base turns 90 degrees to the left, moves forward toward the bottom  
    #    wall of the table, and moves backward 4” when the force sensor is pressed.

    # 5. The Hub displays a frowny face, and the Driving Base waits for 2 seconds.

    # 6. The Driving Base turns 90 degrees to the left and moves forward 10 in, then  
    #    backwards 10 in, then repeats this movement (back and forth) until the judge  
    #    waves his hand in front of the robot (6” or less) and the robot stops.

    # 7. The student then depresses the force sensor, and after a four second delay, 
    #    the robot moves forward toward the right wall of the table.

    # 8. Using the color sensor, when the Driving Base enters the 12” by 12” taped square, 
    #    it turns 90 degrees to the left to face the top wall. The Driving Base must finish 
    #    inside the taped square without touching the tape.
`
                },
                {
                    id: 'challenge8',
                    buttonText: 'Sensors Figure',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: ``
                },
                {
                    id: 'challenge9',
                    buttonText: 'Sensors Quiz',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: ``
                },
                {
                    id: 'challenge10',
                    buttonText: 'Sensors Wait Until',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: ``
                },
                {
                    id: 'challenge11',
                    buttonText: 'Sensors Repeat Until',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: ``
                },
            ]
        },
        34: {   // figures
            colorClass: 'challenge-color',
            snippets: [
                {
                    id: 'challenge9x',
                    buttonText: 'Challenge Figures',
                    emoji: '🧿',
                    color: '#8A2BE2',
                    textPython: ``
                },
                {
                    id: 'challenge10',
                    buttonText: 'Shortcuts',
                    emoji: '🧿',
                    color: '#8A2BE2',
                    textPython: ``
                },
            ]
        },
        35: {   // maze runner
            colorClass: 'challenge-color',
            snippets: [
                {
                    id: 'maze1',
                    buttonText: 'Maze Runner Description',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: `
    # This challenge requires the student to code the The Driving Base to perform the
    # basic drive movements (forward, backward, left and right) using the color
    # sensor. The student must choose an appropriate power/speed to ensure the desired
    # response time from their Driving Base. The layout of the maze will change.

    # 1. The Driving Base tires are placed in the center of a 10”x10” opening into a 
    #    simple maze design laid out on a 4 by 8 table surrounded by walls. Since the design 
    #    of the maze will vary, you must make sure to program the Driving Base correctly.

    # 2. When the student starts their robot, the Driving Base should begin driving forward.

    # 2a Forever here or Async task to continuously check the color sensor and respond accordingly.

    # 3. When the color sensor detects Black, the Driving Base should stop moving.

    # 4. When the color sensor detects Green, the Driving Base should turn right 90 degrees.

    # 5. When the color sensor detects Yellow, the Driving Base should turn left 90 degrees.

    # 6. When the sensor detects Blue, the Driving Base should begin driving forward again.

    # 8. When the Driving Base reaches the exit, the Driving Base needs to stop moving, the 
    #    hub must display a heart and play the recorded message, “We made it!”

`
                },
                {
                    id: 'maze2',
                    buttonText: 'Maze Runner Without Lambda',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: `import color
import color_sensor
import motor_pair
import runloop
from hub import port
from runloop import run

PAIR = motor_pair.PAIR_1
SPEED = int(0.25 * 1100)  # 25% speed

def sees_black():
    return color_sensor.color(port.B) == color.BLACK

def does_not_see_black():
    return color_sensor.color(port.B) != color.BLACK

def sees_blue():
    return color_sensor.color(port.B) == color.BLUE

def does_not_see_blue():
    return color_sensor.color(port.B) != color.BLUE

async def watch_black(): # stop on black
    while True:
        # Hand the function to runloop.until (no parentheses); it keeps checking for us
        await runloop.until(sees_black)
        motor_pair.stop(PAIR)  # stop at black
        await runloop.until(does_not_see_black)

async def watch_blue(): # move on blue
    while True:
        await runloop.until(sees_blue)
        motor_pair.move(PAIR, 0, velocity=SPEED)
        await runloop.until(does_not_see_blue)

async def main():
    run(watch_black(), watch_blue())
    motor_pair.move(PAIR, 0, velocity=SPEED)  # start forward

    while True:
        await runloop.sleep_ms(100)

try:
    run(main())
except SystemExit:
    pass
`
                },
                {
                    id: 'maze3',
                    buttonText: 'Maze Runner With Lambda',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: `import color
import color_sensor
import motor_pair
import runloop
from hub import port
from runloop import run

PAIR = motor_pair.PAIR_1
SPEED = int(0.25 * 1100)  # 25% speed

async def watch_black(): # stop on black
    while True:
        await runloop.until(lambda: color_sensor.color(port.B) == color.BLACK)
        motor_pair.stop(PAIR)  # stop at black
        await runloop.until(lambda: color_sensor.color(port.B) != color.BLACK)

async def watch_blue(): # move on blue
    while True:
        await runloop.until(lambda: color_sensor.color(port.B) == color.BLUE)
        motor_pair.move(PAIR, 0, velocity=SPEED)
        await runloop.until(lambda: color_sensor.color(port.B) != color.BLUE)

async def main():
    run(watch_black(), watch_blue())
    motor_pair.move(PAIR, 0, velocity=SPEED)  # start forward

    while True:
        await runloop.sleep_ms(100)

try:
    run(main())
except SystemExit:
    pass
`
                },
            ]
        },
        36: {   // linefollower
            colorClass: 'challenge-color',
            snippets: [
                {
                    id: 'linefollower1',
                    buttonText: 'Line Follower Description',
                    emoji: '🧿',
                    color: '#FF8C00',
                    textPython: `
    # This challenge requires students to apply a basic line-follower program
    # to maneuver around a 30 cm sided double diamond layout, with two planned
    # speed adjustments and stops. To complete this challenge:

    # 1. Starting at a minimum of 30% speed, the robot follows all eight
    # sides of the 30 cm sided double diamond layout and finishes where it
    # starts. The robot may start anywhere on the layout. Note: blue
    # painters tape will be used for the course layout.
    #
    # Coding Hint: 
    #   normal_speed = int(0.3 * 1100)
    #   slow_speed = int(0.2 * 1100)
    #   robot = LineFollow(target_light=70, speed=normal_speed, kp=6.5)
    
    # 2. Two "distance sensor stanchions" will be placed at the end of one
    # of the 30 cm sides on the layout by the judge. When the robot turns
    # the corner, entering a 30 cm side, and comes within 20 cm of a
    # stanchion, the robot must reduce its speed to 20% but continue
    # traveling towards the stanchion. When the robot comes within 10 cm of
    # the stanchion, the robot will stop. The judge will then remove the
    # stanchion and the student can then restart the robot to continue on
    # its path.
        # TODO: Repeat the following loop until the robot returns to its starting position.
        # for ctr in range(300): # number of times to repeat the loop

        # TODO: Set this millimeter threshold so the robot stops when the
        #       stanchion is within 10 cm of the wheels.
        # if is_near(0):
        #    await robot.stop_motors()
        #    while True:
                # TODO: Fix this condition so the button is checked only after
                #       the stanchion is no longer within 10 cm.
                # await runloop.until(lambda: is_near(0))
                # await runloop.until(lambda: bool(button.pressed(button.LEFT)))
                # runloop.sleep_ms(1000)
                # TODO: Fix this loop control so a left-button press exits
                #       this wait loop and lets the robot resume line following.
                # hint: continue will not stop the loop
                # continue
            #continue

        # TODO: Set this millimeter threshold so the robot changes speed when
        #       the stanchion is within 20 cm, then choose a speed lower than its
        # starting speed. hint: 0 is wrong.
        # if is_near(0):
        #   robot.speed = int(0.2 * 1100)

        # Follow the line using the current speed and proportional gain.
        # await robot.follow_line()
        # await runloop.sleep_ms(10) # pause briefly before checking the sensors again

    # 3. The robot can start at any point on the layout, but must stop
    # within 5 cm of its starting point after following the entire layout.

`
                },
            ]
        },
    };

    global.SpikeShared = { ui, renderers, snippetData, bootstrapPage, colorUtils };
})(window);