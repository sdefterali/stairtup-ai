import { useRef, useState } from 'react'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '@/core/firebase/config'
import { Card, toast } from '@/shared/ui'

interface Props {
  logoURL: string | null
  projectId: string
  onUploaded: (url: string) => void
}

export default function LogoUpload({ logoURL, projectId, onUploaded }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !projectId) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB.')
      return
    }

    setUploading(true)
    try {
      const storageRef = ref(storage, `projects/${projectId}/logo`)
      await uploadBytes(storageRef, file)
      const url = await getDownloadURL(storageRef)
      onUploaded(url)
      toast.success('Logo uploaded!')
    } catch {
      toast.error('Failed to upload logo.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Card padding="md">
      <div className="flex items-center gap-4">
        <div
          onClick={() => fileRef.current?.click()}
          className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden bg-gray-50 dark:bg-gray-800"
        >
          {logoURL ? (
            <img src={logoURL} alt="Logo" className="w-full h-full object-cover" />
          ) : (
            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
            </svg>
          )}
        </div>

        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Project Logo</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {uploading ? 'Uploading...' : 'Click to upload (PNG, JPG, max 2MB)'}
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
      </div>
    </Card>
  )
}
