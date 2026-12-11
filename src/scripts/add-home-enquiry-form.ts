/**
 * Adds a short enquiry form to the bottom of the home page.
 *
 * Creates a "Quick Enquiry" form (name, phone, email, message) in Forms, then appends a
 * Form Block that uses it to the home page and publishes. Safe to re-run: it reuses the
 * form if it exists and skips the page if it already has a Form Block. Editors can move
 * or edit both afterwards in the admin (Pages → home, and Forms → Quick Enquiry).
 *
 * Run (needs a working MONGODB_URI in .env):
 *   pnpm payload run src/scripts/add-home-enquiry-form.ts
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

const FORM_TITLE = 'Quick Enquiry'

const lexical = (children: any[]) => ({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children },
})
const text = (value: string) => ({
  type: 'text',
  text: value,
  format: 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const paragraph = (value: string) => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: 0,
  children: [text(value)],
})
const heading = (value: string) => ({
  type: 'heading',
  tag: 'h2',
  format: 'center',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children: [text(value)],
})

const run = async () => {
  const payload = await getPayload({ config: configPromise })

  // 1. The form
  const existing = await payload.find({
    collection: 'forms',
    where: { title: { equals: FORM_TITLE } },
    limit: 1,
    depth: 0,
  })

  let formId = existing.docs[0]?.id
  if (formId) {
    console.log(`Form "${FORM_TITLE}" already exists (${formId}), reusing it.`)
  } else {
    const notifyTo = process.env.LEAD_NOTIFICATION_EMAIL
    const form = await payload.create({
      collection: 'forms',
      data: {
        title: FORM_TITLE,
        submitButtonLabel: 'Send enquiry',
        confirmationType: 'message',
        confirmationMessage: lexical([
          paragraph('Thank you! Our travel expert will get back to you within 24 hours.'),
        ]),
        fields: [
          { blockType: 'text', name: 'name', label: 'Your name', required: true, width: 100 },
          { blockType: 'text', name: 'phone', label: 'Phone / WhatsApp', required: true, width: 100 },
          { blockType: 'email', name: 'email', label: 'Email', required: false, width: 100 },
          {
            blockType: 'textarea',
            name: 'message',
            label: 'Where would you like to go?',
            required: false,
            width: 100,
          },
        ],
        // Email the team on each submission when a notification address is configured.
        emails: notifyTo
          ? [
              {
                emailTo: notifyTo,
                replyTo: '{{email}}',
                subject: 'New website enquiry from {{name}}',
                message: lexical([paragraph('{{*:table}}')]),
              },
            ]
          : [],
      } as any,
    })
    formId = form.id
    console.log(`Created form "${FORM_TITLE}" (${formId}).`)
  }

  // 2. The home page
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    depth: 0,
    draft: true,
  })
  const home = docs[0]
  if (!home) {
    console.log('Home page not found. Form created; add a Form Block to a page in the admin.')
    process.exit(0)
  }

  // Publishing here would also publish someone's unfinished edits, so stop instead.
  if (home._status === 'draft') {
    console.log(
      'The home page has unpublished draft changes. Publish or discard them in the admin, then re-run.',
    )
    process.exit(1)
  }

  const layout = home.layout || []
  if (layout.some((block) => block.blockType === 'formBlock')) {
    console.log('The home page already has a Form Block. Nothing to change.')
    process.exit(0)
  }

  await payload.update({
    collection: 'pages',
    id: home.id,
    data: {
      _status: 'published',
      layout: [
        ...layout,
        {
          blockType: 'formBlock',
          blockName: 'Quick enquiry',
          form: formId,
          enableIntro: true,
          introContent: lexical([
            heading('Plan your next trip with us'),
            paragraph('Share a few details and our travel experts will call you back within 24 hours.'),
          ]),
        },
      ],
    } as any,
  })

  console.log('Added the enquiry form to the bottom of the home page and published it.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
