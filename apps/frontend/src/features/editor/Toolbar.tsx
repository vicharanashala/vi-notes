import { useEffect, useState } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  UNDO_COMMAND,
  REDO_COMMAND,
  CAN_UNDO_COMMAND,
  CAN_REDO_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
} from "lexical";
import { $isHeadingNode, $createHeadingNode } from "@lexical/rich-text";
import { $setBlocksType } from "@lexical/selection";
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
  $isListNode,
  ListNode,
} from "@lexical/list";
import { $getNearestNodeOfType } from "@lexical/utils";
import { $createParagraphNode } from "lexical";
import { BsParagraph } from "react-icons/bs";
import { FaListOl, FaListUl } from "react-icons/fa";
import { MdRedo, MdUndo } from "react-icons/md";
import { RiFullscreenExitLine, RiFullscreenLine } from "react-icons/ri";
import { TbEye, TbEyeOff } from "react-icons/tb";
import { ToolbarButton } from "@/ui/ToolbarButton";
import { cn } from "@/utils/cn";

type ParagraphBlockType = "paragraph";
type HeadingBlockType = "h1" | "h2" | "h3";
type ListBlockType = "ul" | "ol";

type BlockType = ParagraphBlockType | HeadingBlockType | ListBlockType;

interface ToolbarState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  blockType: BlockType;
  canUndo: boolean;
  canRedo: boolean;
}

function Divider() {
  return <div className="w-px h-5 bg-border mx-1 shrink-0" />;
}

interface ToolbarProps {
  isFullscreen: boolean;
  onToggleFullscreen: (value?: boolean) => Promise<void>;
  antiDistraction: boolean;
  setAntiDistraction: (value: boolean) => void;
}

export function Toolbar({ isFullscreen, onToggleFullscreen, antiDistraction, setAntiDistraction }: ToolbarProps) {
  const [editor] = useLexicalComposerContext();

  const [state, setState] = useState<ToolbarState>({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    blockType: "paragraph",
    canUndo: false,
    canRedo: false,
  });

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) return;

        const bold = selection.hasFormat("bold");
        const italic = selection.hasFormat("italic");
        const underline = selection.hasFormat("underline");
        const strikethrough = selection.hasFormat("strikethrough");

        const anchor = selection.anchor.getNode();
        const element = anchor.getKey() === "root" ? anchor : anchor.getTopLevelElementOrThrow();

        let blockType: BlockType = "paragraph";

        if ($isHeadingNode(element)) {
          blockType = element.getTag() as BlockType;
        } else if ($isListNode(element)) {
          const parent = $getNearestNodeOfType(anchor, ListNode);
          const listType = parent ? parent.getListType() : element.getListType();

          blockType = listType === "bullet" ? "ul" : "ol";
        }

        setState((prev) => ({
          ...prev,
          bold,
          italic,
          underline,
          strikethrough,
          blockType,
        }));
      });
    });
  }, [editor]);

  useEffect(() => {
    const unregisterUndo = editor.registerCommand(
      CAN_UNDO_COMMAND,
      (payload) => {
        setState((prev) => ({ ...prev, canUndo: payload }));
        return false;
      },
      COMMAND_PRIORITY_CRITICAL,
    );

    const unregisterRedo = editor.registerCommand(
      CAN_REDO_COMMAND,
      (payload) => {
        setState((prev) => ({ ...prev, canRedo: payload }));
        return false;
      },
      COMMAND_PRIORITY_CRITICAL,
    );

    return () => {
      unregisterUndo();
      unregisterRedo();
    };
  }, [editor]);

  const setBlock = (type: BlockType) => {
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;

      if (type === "ul") {
        editor.dispatchCommand(
          state.blockType === "ul" ? REMOVE_LIST_COMMAND : INSERT_UNORDERED_LIST_COMMAND,
          undefined,
        );
        return;
      }

      if (type === "ol") {
        editor.dispatchCommand(
          state.blockType === "ol" ? REMOVE_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND,
          undefined,
        );
        return;
      }

      if (type === "paragraph") {
        $setBlocksType(selection, () => $createParagraphNode());
        return;
      }

      $setBlocksType(selection, () => $createHeadingNode(type));
    });
  };

  return (
    <div
      className={cn(
        "flex items-center flex-wrap gap-0.5 px-3 py-2 border-b bg-surface",
        isFullscreen && "sticky inset-x-0 top-0 z-50 rounded-b-lg shadow",
      )}
    >
      {!antiDistraction && (
        <>
          <ToolbarButton
            title="Undo"
            disabled={!state.canUndo}
            onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
          >
            <MdUndo />
          </ToolbarButton>
          <ToolbarButton
            title="Redo"
            disabled={!state.canRedo}
            onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
          >
            <MdRedo />
          </ToolbarButton>

          <Divider />

          <ToolbarButton
            active={state.blockType === "h1"}
            onClick={() => setBlock("h1")}
            title="H1"
          >
            H<sub>1</sub>
          </ToolbarButton>
          <ToolbarButton
            active={state.blockType === "h2"}
            onClick={() => setBlock("h2")}
            title="H2"
          >
            H<sub>2</sub>
          </ToolbarButton>
          <ToolbarButton
            active={state.blockType === "h3"}
            onClick={() => setBlock("h3")}
            title="H3"
          >
            H<sub>3</sub>
          </ToolbarButton>
          <ToolbarButton
            active={state.blockType === "paragraph"}
            onClick={() => setBlock("paragraph")}
            title="Paragraph"
          >
            <BsParagraph />
          </ToolbarButton>

          <Divider />

          <ToolbarButton
            active={state.bold}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
            title="Bold"
          >
            <b>B</b>
          </ToolbarButton>
          <ToolbarButton
            active={state.italic}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
            title="Italic"
          >
            <i>I</i>
          </ToolbarButton>
          <ToolbarButton
            active={state.underline}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
            title="Underline"
          >
            <u>U</u>
          </ToolbarButton>
          <ToolbarButton
            active={state.strikethrough}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")}
            title="Strike"
          >
            <s>S</s>
          </ToolbarButton>

          <Divider />

          <ToolbarButton
            active={state.blockType === "ul"}
            onClick={() => setBlock("ul")}
            title="Bullet"
          >
            <FaListUl />
          </ToolbarButton>
          <ToolbarButton
            active={state.blockType === "ol"}
            onClick={() => setBlock("ol")}
            title="Numbered"
          >
            <FaListOl />
          </ToolbarButton>
        </>
      )}
      <div className="ml-auto flex items-center gap-0.5">
        <ToolbarButton
          active={antiDistraction}
          onClick={() => {
            setAntiDistraction(!antiDistraction);
            void onToggleFullscreen(true);
          }}
          title={antiDistraction ? "Exit anti-distraction mode" : "Anti-distraction mode"}
          rightButton={antiDistraction}
        >
          {antiDistraction ? <TbEye /> : <TbEyeOff />}
        </ToolbarButton>
        {!antiDistraction && (
          <>
            <Divider />
            <ToolbarButton
              active={isFullscreen}
              onClick={() => void onToggleFullscreen()}
              title={isFullscreen ? "Exit fullscreen (Esc)" : "Fullscreen"}
              rightButton
            >
              {isFullscreen ? <RiFullscreenExitLine /> : <RiFullscreenLine />}
            </ToolbarButton>
          </>
        )}
      </div>
    </div>
  );
}
