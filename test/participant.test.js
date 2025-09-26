// 参加者管理機能のテスト

describe('参加者管理機能', () => {
    let participants;

    beforeEach(() => {
        // 各テストの前に参加者リストを初期化
        participants = new ParticipantManager();
    });

    describe('参加者の登録', () => {
        test('新しい参加者を追加できる', () => {
            const name = '太郎';
            const participant = participants.add(name);
            
            expect(participant.id).toBeDefined();
            expect(participant.name).toBe(name);
            expect(participant.targetTime).toBeUndefined();
            expect(participant.result).toBeUndefined();
        });

        test('複数の参加者を追加できる', () => {
            participants.add('太郎');
            participants.add('花子');
            participants.add('次郎');

            expect(participants.getAll().length).toBe(3);
        });

        test('同じ名前の参加者も追加できる', () => {
            participants.add('太郎');
            participants.add('太郎');

            const allParticipants = participants.getAll();
            expect(allParticipants.length).toBe(2);
            expect(allParticipants[0].id).not.toBe(allParticipants[1].id);
        });
    });

    describe('参加者の取得', () => {
        test('IDで参加者を取得できる', () => {
            const participant = participants.add('太郎');
            const found = participants.getById(participant.id);

            expect(found).toEqual(participant);
        });

        test('存在しないIDの場合はundefinedを返す', () => {
            const found = participants.getById('non-existent-id');
            expect(found).toBeUndefined();
        });

        test('全参加者のリストを取得できる', () => {
            participants.add('太郎');
            participants.add('花子');

            const all = participants.getAll();
            expect(all.length).toBe(2);
            expect(all[0].name).toBe('太郎');
            expect(all[1].name).toBe('花子');
        });
    });

    describe('ゲーム開始時の処理', () => {
        test('参加者に目標時間を設定できる', () => {
            const participant = participants.add('太郎');
            const targetTime = participants.assignTargetTime(participant.id);

            expect(targetTime).toBeGreaterThanOrEqual(10);
            expect(targetTime).toBeLessThanOrEqual(15);
            expect(participants.getById(participant.id).targetTime).toBe(targetTime);
        });

        test('目標時間は10, 11, 12, 13, 14, 15のいずれかになる', () => {
            const validTimes = [10, 11, 12, 13, 14, 15];
            const results = new Set();

            // 100回試行して、すべての値が出現することを確認
            for (let i = 0; i < 100; i++) {
                const participant = participants.add(`テスト${i}`);
                const targetTime = participants.assignTargetTime(participant.id);
                results.add(targetTime);
            }

            validTimes.forEach(time => {
                expect(results.has(time)).toBe(true);
            });
        });
    });

    describe('結果の記録', () => {
        test('参加者の結果を記録できる', () => {
            const participant = participants.add('太郎');
            participants.assignTargetTime(participant.id);
            
            const actualTime = 10.5;
            participants.recordResult(participant.id, actualTime);

            const updated = participants.getById(participant.id);
            expect(updated.result).toBeDefined();
            expect(updated.result.actualTime).toBe(actualTime);
            expect(updated.result.difference).toBe(0.5);
        });

        test('目標時間との差分が正しく計算される', () => {
            const participant = participants.add('太郎');
            participants.assignTargetTime(participant.id);
            const targetTime = participants.getById(participant.id).targetTime;
            
            const actualTime = targetTime + 0.8;
            participants.recordResult(participant.id, actualTime);

            const result = participants.getById(participant.id).result;
            expect(result.difference).toBeCloseTo(0.8, 2);
        });
    });

    describe('ランキング機能', () => {
        test('差分の小さい順にランキングを取得できる', () => {
            const p1 = participants.add('太郎');
            const p2 = participants.add('花子');
            const p3 = participants.add('次郎');

            participants.assignTargetTime(p1.id);
            participants.assignTargetTime(p2.id);
            participants.assignTargetTime(p3.id);

            // それぞれの目標時間を取得
            const t1 = participants.getById(p1.id).targetTime;
            const t2 = participants.getById(p2.id).targetTime;
            const t3 = participants.getById(p3.id).targetTime;

            // 差分が 花子 < 次郎 < 太郎 になるように記録
            participants.recordResult(p1.id, t1 + 1.5);  // 差分1.5秒
            participants.recordResult(p2.id, t2 + 0.2);  // 差分0.2秒
            participants.recordResult(p3.id, t3 - 0.8);  // 差分0.8秒（絶対値）

            const ranking = participants.getRanking();

            expect(ranking[0].name).toBe('花子');
            expect(ranking[0].rank).toBe(1);
            expect(ranking[1].name).toBe('次郎');
            expect(ranking[1].rank).toBe(2);
            expect(ranking[2].name).toBe('太郎');
            expect(ranking[2].rank).toBe(3);
        });

        test('まだプレイしていない参加者は含まれない', () => {
            const p1 = participants.add('太郎');
            const p2 = participants.add('花子');
            const p3 = participants.add('次郎');

            participants.assignTargetTime(p1.id);
            participants.assignTargetTime(p2.id);
            participants.assignTargetTime(p3.id);

            // 太郎と花子のみ結果を記録
            const t1 = participants.getById(p1.id).targetTime;
            const t2 = participants.getById(p2.id).targetTime;

            participants.recordResult(p1.id, t1 + 0.5);
            participants.recordResult(p2.id, t2 + 0.3);

            const ranking = participants.getRanking();
            expect(ranking.length).toBe(2);
            expect(ranking.find(r => r.name === '次郎')).toBeUndefined();
        });

        test('同じ差分の場合は同じ順位になる', () => {
            const p1 = participants.add('太郎');
            const p2 = participants.add('花子');
            const p3 = participants.add('次郎');

            participants.assignTargetTime(p1.id);
            participants.assignTargetTime(p2.id);
            participants.assignTargetTime(p3.id);

            // 全員の差分を同じにする
            const t1 = participants.getById(p1.id).targetTime;
            const t2 = participants.getById(p2.id).targetTime;
            const t3 = participants.getById(p3.id).targetTime;

            participants.recordResult(p1.id, t1 + 0.5);
            participants.recordResult(p2.id, t2 + 0.5);
            participants.recordResult(p3.id, t3 + 0.5);

            const ranking = participants.getRanking();
            expect(ranking.every(r => r.rank === 1)).toBe(true);
        });
    });

    describe('全員終了の確認', () => {
        test('全員がプレイ済みの場合trueを返す', () => {
            const p1 = participants.add('太郎');
            const p2 = participants.add('花子');

            participants.assignTargetTime(p1.id);
            participants.assignTargetTime(p2.id);

            expect(participants.isAllFinished()).toBe(false);

            const t1 = participants.getById(p1.id).targetTime;
            participants.recordResult(p1.id, t1 + 0.5);

            expect(participants.isAllFinished()).toBe(false);

            const t2 = participants.getById(p2.id).targetTime;
            participants.recordResult(p2.id, t2 + 0.3);

            expect(participants.isAllFinished()).toBe(true);
        });

        test('参加者がいない場合はtrueを返す', () => {
            expect(participants.isAllFinished()).toBe(true);
        });
    });
});