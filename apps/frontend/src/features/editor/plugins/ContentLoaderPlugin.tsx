import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useEffect } from "react";

interface ContentLoaderPluginProps {
  content: string;
}

export function ContentLoaderPlugin({ content }: ContentLoaderPluginProps) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    if (content) {
      const newState = editor.parseEditorState(content);
      editor.setEditorState(newState);
    }

    editor.setEditable(true);
  }, [editor, content]);

  return null;
}
