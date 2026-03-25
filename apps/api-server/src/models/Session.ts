import mongoose, {Schema, Document} from 'mongoose';

interface IKeystroke {
    pressTime: number;
    releaseTime: number;
    dwellTime: number;
    flightTime: number;
}
export interface ISession extends Document {
    userId: string;
    startTime: Date;
    endTime?: Date;
    keystrokeBuffer: IKeystroke[];
    isPasted: boolean;
}
const SessionSchema: Schema = new Schema({
    userId: {type: String, required: true},
    startTime: {type: Date, default: Date.now},
    endTime: {type: Date},
    keystrokeBuffer: [{
        pressTime: Number,
        releaseTime: Number,
        dwellTime: Number,
        flightTime: Number,
        keyType: String
    }],
    isPasted: {type: Boolean, default: false}
})

export default mongoose.model<ISession>('Session', SessionSchema);