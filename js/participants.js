// 参加者管理クラス
class ParticipantManager {
    constructor() {
        this.participants = [];
        this.nextId = 1;
    }

    // 新しい参加者を追加
    add(name) {
        const participant = {
            id: String(this.nextId++),
            name: name,
            targetTime: undefined,
            result: undefined
        };
        this.participants.push(participant);
        return participant;
    }

    // IDで参加者を取得
    getById(id) {
        return this.participants.find(p => p.id === id);
    }

    // 全参加者を取得
    getAll() {
        return this.participants;
    }

    // 参加者に目標時間を設定（10〜15秒のランダム）
    assignTargetTime(id) {
        const participant = this.getById(id);
        if (!participant) return;
        
        // 10〜15の整数をランダムに選択
        const targetTime = Math.floor(Math.random() * 6) + 10;
        participant.targetTime = targetTime;
        return targetTime;
    }

    // 結果を記録
    recordResult(id, actualTime) {
        const participant = this.getById(id);
        if (!participant || !participant.targetTime) return;
        
        const difference = Math.abs(actualTime - participant.targetTime);
        participant.result = {
            actualTime: actualTime,
            difference: difference
        };
    }

    // ランキングを取得
    getRanking() {
        // 結果がある参加者のみをフィルタリング
        const finishedParticipants = this.participants.filter(p => p.result);
        
        // 差分でソート
        const sorted = finishedParticipants.sort((a, b) => 
            a.result.difference - b.result.difference
        );
        
        // ランク付け
        let currentRank = 1;
        let previousDiff = null;
        
        return sorted.map((participant, index) => {
            if (previousDiff !== null && participant.result.difference > previousDiff) {
                currentRank = index + 1;
            }
            previousDiff = participant.result.difference;
            
            return {
                rank: currentRank,
                id: participant.id,
                name: participant.name,
                targetTime: participant.targetTime,
                actualTime: participant.result.actualTime,
                difference: participant.result.difference
            };
        });
    }

    // 全員が終了したかチェック
    isAllFinished() {
        if (this.participants.length === 0) return true;
        return this.participants.every(p => p.result !== undefined);
    }

    // リセット
    reset() {
        this.participants = [];
        this.nextId = 1;
    }
}