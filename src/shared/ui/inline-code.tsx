export function InlineCode({ text }: { text: string }) {
  return text.split(/\x60([^\x60]+)\x60/g).map((part, index) => index % 2 === 0 ? part : <code key={index}>{part}</code>)
}
