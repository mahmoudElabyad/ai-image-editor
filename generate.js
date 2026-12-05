export default async function handler(req, res) {
  //仅支持 POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { prompt, image, mask, width, height } = req.body

    if (!prompt || !image || !mask) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Pollinations image edits endpoint (OpenAI-compatible)
    const pollinationsUrl = 'https://gen.pollinations.ai/v1/images/edits'

    const formData = new FormData()
    formData.append('prompt', prompt)
    formData.append('model', 'black-forest-labs/flux.1-kontext-pro')
    formData.append('size', `${width}x${height}`)

    // Convert base64 to blob for image
    const imageBlob = await fetch(image).then((r) => r.blob())
    formData.append('image', imageBlob, 'image.png')

    // Convert base64 to blob for mask
    const maskBlob = await fetch(mask).then((r) => r.blob())
    formData.append('mask', maskBlob, 'mask.png')

    const pollRes = await fetch(pollinationsUrl, {
      method: 'POST',
      body: formData,
    })

    if (!pollRes.ok) {
      const text = await pollRes.text()
      return res.status(pollRes.status).json({ error: text })
    }

    const blob = await pollRes.blob()
    const arrayBuffer = await blob.arrayBuffer()
    const base64 = Buffer.from(arrayBuffer).toString('base64')

    return res.status(200).json({ imageBase64: `data:image/png;base64,${base64}` })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message })
  }
}
