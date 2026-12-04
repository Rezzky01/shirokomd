// Hsin Asistent — audio conversion utilities
// Converts an authorized/local MP4 buffer to an MP3 buffer using FFmpeg.

import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import ffmpeg from 'fluent-ffmpeg'
import ffmpegPath from 'ffmpeg-static'

if (ffmpegPath) ffmpeg.setFfmpegPath(ffmpegPath)

const MAX_INPUT_BYTES = 64 * 1024 * 1024
const MAX_OUTPUT_BYTES = 24 * 1024 * 1024

export async function convertVideoToMp3(input, {
  bitrate = '128k',
  maxOutputBytes = MAX_OUTPUT_BYTES
} = {}) {
  const buffer = Buffer.isBuffer(input) ? input : Buffer.from(input || [])
  if (!buffer.length) throw new Error('Data video kosong.')
  if (buffer.length > MAX_INPUT_BYTES) throw new Error('Video melebihi batas 64 MB.')
  if (!ffmpegPath) throw new Error('Binary FFmpeg tidak tersedia. Pastikan ffmpeg-static terpasang.')

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'hsin-play-'))
  const inputPath = path.join(dir, 'source.mp4')
  const outputPath = path.join(dir, 'audio.mp3')

  try {
    await fs.writeFile(inputPath, buffer)

    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .noVideo()
        .audioCodec('libmp3lame')
        .audioBitrate(bitrate)
        .audioChannels(2)
        .audioFrequency(44100)
        .format('mp3')
        .outputOptions('-map_metadata', '-1')
        .on('error', error => reject(new Error(`FFmpeg gagal mengonversi audio: ${error.message}`)))
        .on('end', resolve)
        .save(outputPath)
    })

    const stat = await fs.stat(outputPath)
    if (!stat.size) throw new Error('Hasil konversi MP3 kosong.')
    if (stat.size > maxOutputBytes) {
      throw new Error(`Ukuran MP3 terlalu besar (${(stat.size / 1024 / 1024).toFixed(2)} MB).`)
    }

    return await fs.readFile(outputPath)
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {})
  }
}

export default { convertVideoToMp3 }
