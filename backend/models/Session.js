import mongoose from 'mongoose'

const pasteEventSchema = new mongoose.Schema(
  {
    timestamp: {
      type: Date,
      default: Date.now,
      required: true
    },
    characterCount: {
      type: Number,
      required: [true, 'Character count is required'],
      min: 0
    },
    position: {
      type: Number,
      default: 0
    }
  },
  { _id: true }
)

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required']
    },
    content: {
      type: String,
      default: ''
    },
    pasteEvents: [pasteEventSchema],
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
)

// Update the updatedAt field before save
sessionSchema.pre('save', function (next) {
  this.updatedAt = Date.now()
  next()
})

const Session = mongoose.model('Session', sessionSchema)

export default Session
