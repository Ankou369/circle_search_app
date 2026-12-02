// --- サークル一覧の検索（入力に合わせてその場で絞り込む＋候補表示） ---
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('circle-search-input');
    if (!input) return;
    const box = document.getElementById('circle-search-suggest');

    const filter = () => {
        // 「#音楽系」でも「音楽系」でもヒットするよう、#は取り除いて比べる
        const keyword = input.value.trim().toLowerCase().replace(/#/g, '');
        let visible = 0;

        document.querySelectorAll('.circle-card').forEach(card => {
            const name = (card.dataset.name || '').toLowerCase();
            const show = name.includes(keyword);
            card.classList.toggle('hidden', !show);
            if (show) visible++;
        });

        const noResult = document.getElementById('circle-search-empty');
        if (noResult) {
            noResult.classList.toggle('hidden', visible !== 0);
        }

        // ハッシュタグ一覧のチップ: 検索語と一致するものを選択状態にする
        document.querySelectorAll('.tag-chip').forEach(chip => {
            const on = !!keyword && (chip.dataset.tag || '').toLowerCase() === keyword;
            chip.classList.toggle('bg-slate-900', on);
            chip.classList.toggle('text-white', on);
            chip.classList.toggle('bg-white', !on);
            chip.classList.toggle('text-slate-600', !on);
        });
    };

    // チップをタップしたらそのタグで絞り込む（もう一度タップで解除）
    document.querySelectorAll('.tag-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const tag = chip.dataset.tag || '';
            const current = input.value.trim().replace(/#/g, '');
            input.value = (current === tag) ? '' : tag;
            filter();
            hideSuggest();
        });
    });

    // 候補の元データ: 表示中のカードからサークル名とハッシュタグを集める
    const candidates = [];
    const seen = new Set();
    const addCandidate = (type, value) => {
        const key = type + ':' + value;
        if (value && !seen.has(key)) {
            seen.add(key);
            candidates.push({ type, value });
        }
    };
    document.querySelectorAll('.circle-card').forEach(card => {
        addCandidate('name', card.dataset.circleName || '');
        (card.dataset.tags || '').split(/\s+/).forEach(tag => addCandidate('tag', tag.replace(/^#/, '')));
    });

    const hideSuggest = () => { if (box) box.classList.add('hidden'); };

    // キーボードで選んでいる候補（-1 = 未選択）
    let activeIndex = -1;
    let currentHits = [];
    let suggestButtons = [];

    const paintActive = () => {
        suggestButtons.forEach((btn, i) => {
            btn.classList.toggle('bg-slate-100', i === activeIndex);
        });
    };

    const selectCandidate = (c) => {
        input.value = c.value;
        filter();
        hideSuggest();
    };

    const renderSuggest = () => {
        if (!box) return;
        const keyword = input.value.trim().toLowerCase().replace(/#/g, '');
        if (!keyword) { hideSuggest(); return; }
        const hits = candidates
            .filter(c => c.value.toLowerCase().includes(keyword))
            .sort((a, b) => {
                const aHead = a.value.toLowerCase().startsWith(keyword) ? 0 : 1;
                const bHead = b.value.toLowerCase().startsWith(keyword) ? 0 : 1;
                return aHead - bHead;
            })
            .slice(0, 8);
        if (!hits.length) { hideSuggest(); return; }
        box.innerHTML = '';
        currentHits = hits;
        suggestButtons = [];
        activeIndex = -1;
        hits.forEach((c, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-full flex items-center gap-2 px-3 py-2.5 text-left text-xs font-bold hover:bg-slate-50 active:bg-slate-100';
            const icon = document.createElement('i');
            icon.className = c.type === 'tag'
                ? 'fa-solid fa-hashtag text-brand-500 w-4 text-center'
                : 'fa-solid fa-users text-slate-400 w-4 text-center';
            const label = document.createElement('span');
            label.textContent = c.type === 'tag' ? '#' + c.value : c.value;
            btn.appendChild(icon);
            btn.appendChild(label);
            // blur より先に拾えるよう mousedown で確定する
            btn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                selectCandidate(c);
            });
            btn.addEventListener('mouseenter', () => {
                activeIndex = idx;
                paintActive();
            });
            suggestButtons.push(btn);
            box.appendChild(btn);
        });
        box.classList.remove('hidden');
    };

    input.addEventListener('input', () => { filter(); renderSuggest(); });
    input.addEventListener('focus', renderSuggest);
    input.addEventListener('blur', () => setTimeout(hideSuggest, 120));
    input.addEventListener('keydown', (e) => {
        // IMEの変換中は矢印・Enterを横取りしない（変換操作を邪魔しない）
        if (e.isComposing) return;
        if (e.key === 'Escape') { hideSuggest(); return; }
        if (!box || box.classList.contains('hidden')) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const n = suggestButtons.length;
            if (!n) return;
            activeIndex = e.key === 'ArrowDown'
                ? (activeIndex + 1) % n
                : (activeIndex - 1 + n) % n;
            paintActive();
        } else if (e.key === 'Enter') {
            if (activeIndex >= 0 && currentHits[activeIndex]) {
                e.preventDefault();
                selectCandidate(currentHits[activeIndex]);
            }
        }
    });

    // 詳細ページのハッシュタグから来たとき（/list?q=音楽系）は最初から絞り込む
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) {
        input.value = q;
        filter();
    }
});
