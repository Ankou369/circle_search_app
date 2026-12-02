# -*- coding: utf-8 -*-
"""87サークルへのハッシュタグ種まき。

ハッシュタグ機能 (commit 518ad29) で種まきした87サークルにもタグを付ける。
タグ案は 2026-12-02 にユーザーが一覧を確認して承認済み。

方針:
- 名前・活動内容から明らかなものだけ付ける（最大2タグ）。
  「初心者歓迎」など名前から分からないタグは付けない。
- 判断できない11サークルは付けない（下の SKIPPED 参照）。あとで各サークルが
  自分で登録すればよい。
- 既にタグがあるサークルは上書きしない。タグが空の行だけ更新する。
- circle_info.hashtags はスペース区切り。

使い方:
    python seed_hashtags.py            # dry-run: 何件更新されるかだけ表示
    python seed_hashtags.py --apply    # 実際に DB を更新する
"""
import sys

# username -> スペース区切りタグ
TAGS = {
    # --- 運動系 37/48 ---
    "archery": "アーチェリー系",
    "amefuto": "アメフト系",
    "karate": "空手系",
    "gymnastics": "体操系",
    "kyudo": "弓道系",
    "kyogi_dance": "ダンス系",
    "kendo": "剣道系",
    "hard_tennis": "テニス系",
    "shochakai_volley": "バレー系",
    "cycling": "サイクリング系",
    "judo": "柔道系",
    "shorinji_kempo": "少林寺拳法系",
    "w_soccer": "サッカー系",
    "w_basketball": "バスケ系",
    "w_volleyball": "バレー系",
    "swimming": "水泳系",
    "soft_tennis": "ソフトテニス系",
    "tanken": "アウトドア系",
    "m_soccer": "サッカー系",
    "m_basketball": "バスケ系",
    "m_volleyball": "バレー系",
    "m_handball": "ハンドボール系",
    "taekwondo": "テコンドー系",
    "tennis": "テニス系",
    "triathlon": "トライアスロン系",
    "badminton_club": "バドミントン系",
    "badminton": "バドミントン系",
    "bouldering": "ボルダリング系",
    "yacht": "ヨット系",
    "rugby": "ラグビー系",
    "dance_ishiyaku": "ダンス系",
    "shinkyokushin": "空手系",
    "table_tennis": "卓球系",
    "ice_hockey_m": "アイスホッケー系",
    "pickleball": "ピックルボール系",
    "muscle": "筋トレ系",
    "track_field": "陸上系",
    # --- 文化系 39/39 ---
    "dj": "音楽系 DJ系",
    "flan": "医療系",
    "pmc": "音楽系",
    "partners_shoes": "LGBTQ系",
    "peace_caravan": "平和系",
    "ronrock": "音楽系",
    "stars": "国際系",
    "study_for_two": "ボランティア系",
    "igo": "囲碁系",
    "ishikei_keion": "音楽系",
    "eco_magic": "マジック系",
    "iroha_dan": "演劇系",
    "ryuseikai": "茶道系",
    "ccc": "お笑い系",
    "boat": "ボランティア系",
    "kyogi_karuta": "かるた系",
    "kuragi": "音楽系",
    "keion": "音楽系",
    "eureka": "国際系",
    "shishinoko": "社会系",
    "shashin": "写真系",
    "shodo": "書道系",
    "suisogaku": "音楽系",
    "chodai_no_yu": "旅行系 温泉系",
    "kaientai": "ボランティア系",
    "hamonepia": "アカペラ系",
    "biotope": "環境系",
    "bijutsu": "美術系",
    "bungei": "文芸系",
    "hoso_kenkyukai": "放送系",
    "boardgame": "ボードゲーム系",
    "rakugo": "落語系",
    "waka_sosaku": "和歌系",
    "e_rockers": "音楽系",
    "costellar": "コスプレ系",
    "lifelogfactory": "ものづくり系",
    "nagasaki_sips": "ボランティア系",
    "kado": "華道系",
    "shogi": "将棋系",
}

# 名前だけでは種目が判断できないため付けないもの（11件）
SKIPPED = [
    "maybes", "nx", "volvicrew", "bobcats", "chosa_heidan", "jackpot",
    "isana", "berries", "forza", "toppu", "zao",
]


def main():
    apply = "--apply" in sys.argv
    import app as campus  # import 時に init_db() が走る
    db = campus.connect_db()
    updated, already, missing = [], [], []
    for username, tags in sorted(TAGS.items()):
        row = db.execute(
            "SELECT hashtags FROM circle_info WHERE circle_id = ?", (username,)
        ).fetchone()
        if row is None:
            missing.append(username)
            continue
        if row[0]:
            already.append(username)
            continue
        if apply:
            db.execute(
                "UPDATE circle_info SET hashtags = ? WHERE circle_id = ?",
                (tags, username),
            )
        updated.append((username, tags))
    if apply:
        db.commit()
    db.close()
    print(f"{'更新' if apply else '更新予定'}: {len(updated)}件 / "
          f"タグ済みスキップ: {len(already)}件 / 未登録: {len(missing)}件")
    for username, tags in updated:
        print(f"  {username}: {tags}")
    if already:
        print("タグ済み:", ", ".join(already))
    if missing:
        print("未登録:", ", ".join(missing))
    if not apply:
        print("※ dry-run です。実際に更新するには --apply を付けてください。")


if __name__ == "__main__":
    main()
