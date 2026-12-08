(() => {
    const section = document.querySelector('.donna-archive');
    if (!section) return;

    const board = section.querySelector('.donna-archive-board');
    const pieces = [...board.querySelectorAll('.donna-archive-piece')];
    const reset = section.querySelector('.donna-archive-reset');
    let topLayer = pieces.length;
    let drag = null;

    const front = piece => { piece.style.zIndex = String(++topLayer); };
    const position = piece => ({ x: piece.offsetLeft, y: piece.offsetTop });

    function move(piece, x, y) {
        if (!board.clientWidth || !board.clientHeight) return;
        const maxX = Math.max(0, board.clientWidth - piece.offsetWidth);
        const maxY = Math.max(0, board.clientHeight - piece.offsetHeight);
        piece.style.left = `${Math.max(0, Math.min(x, maxX)) / board.clientWidth * 100}%`;
        piece.style.top = `${Math.max(0, Math.min(y, maxY)) / board.clientHeight * 100}%`;
    }

    function finish(cancel = false) {
        if (!drag) return;
        const current = drag;
        drag = null;
        if (cancel) move(current.piece, current.x, current.y);
        current.piece.classList.remove('is-dragging');
        if (current.piece.hasPointerCapture(current.id)) {
            current.piece.releasePointerCapture(current.id);
        }
    }

    pieces.forEach(piece => {
        piece.addEventListener('dragstart', event => event.preventDefault());
        piece.addEventListener('focus', () => front(piece));
        piece.addEventListener('click', () => front(piece));

        piece.addEventListener('pointerdown', event => {
            if (!event.isPrimary || event.button !== 0 || drag) return;
            event.preventDefault();
            piece.focus({ preventScroll: true });
            front(piece);
            const start = position(piece);
            drag = {
                piece, id: event.pointerId,
                startX: event.clientX, startY: event.clientY,
                x: start.x, y: start.y,
                width: board.clientWidth, height: board.clientHeight
            };
            piece.classList.add('is-dragging');
            piece.setPointerCapture(event.pointerId);
        });

        piece.addEventListener('pointermove', event => {
            if (!drag || drag.piece !== piece || event.pointerId !== drag.id) return;
            // Cancel safely if the viewport changes during a gesture.
            if (board.clientWidth !== drag.width || board.clientHeight !== drag.height) {
                finish();
                return;
            }
            move(piece, drag.x + event.clientX - drag.startX,
                drag.y + event.clientY - drag.startY);
        });
        piece.addEventListener('pointerup', event => {
            if (drag?.id === event.pointerId) finish();
        });
        piece.addEventListener('pointercancel', event => {
            if (drag?.id === event.pointerId) finish(true);
        });
        piece.addEventListener('lostpointercapture', event => {
            if (drag?.id === event.pointerId) finish();
        });

        piece.addEventListener('keydown', event => {
            if (event.key === 'Escape' && drag) {
                event.preventDefault();
                finish(true);
                return;
            }
            const directions = {
                ArrowLeft: [-1, 0], ArrowRight: [1, 0],
                ArrowUp: [0, -1], ArrowDown: [0, 1]
            };
            const direction = directions[event.key];
            if (!direction || drag) return;
            event.preventDefault();
            front(piece);
            const step = event.shiftKey ? 30 : 10;
            const current = position(piece);
            move(piece, current.x + direction[0] * step,
                current.y + direction[1] * step);
        });
    });

    reset.addEventListener('click', () => {
        finish();
        pieces.forEach(piece => {
            piece.style.removeProperty('left');
            piece.style.removeProperty('top');
            piece.style.removeProperty('z-index');
        });
        topLayer = pieces.length;
    });

    section.classList.add('is-interactive');
    section.querySelector('.donna-archive-tools').hidden = false;
})();
