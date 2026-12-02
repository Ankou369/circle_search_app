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
    };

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
        hits.forEach(c => {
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
                input.value = c.value;
                filter();
                hideSuggest();
            });
            box.appendChild(btn);
        });
        box.classList.remove('hidden');
    };

    input.addEventListener('input', () => { filter(); renderSuggest(); });
    input.addEventListener('focus', renderSuggest);
    input.addEventListener('blur', () => setTimeout(hideSuggest, 120));
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideSuggest(); });

    // 詳細ページのハッシュタグから来たとき（/list?q=音楽系）は最初から絞り込む
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) {
        input.value = q;
        filter();
    }
});
