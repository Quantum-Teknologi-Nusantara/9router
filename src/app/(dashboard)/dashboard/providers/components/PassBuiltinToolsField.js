"use client";

import { useId } from "react";
import PropTypes from "prop-types";

export default function PassBuiltinToolsField({ checked, onChange }) {
  const hintId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label className="flex items-center gap-2 text-sm font-medium text-text-main cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-describedby={hintId}
          className="size-4 rounded border-black/20 dark:border-white/20 accent-primary cursor-pointer"
        />
        Pass Anthropic built-in tools
      </label>
      <p id={hintId} className="text-xs text-text-muted">
        Pass Anthropic built-in tools (web search, web fetch, code execution) to this upstream. Turn on only when the upstream is Claude or another 9router that forwards to Claude.
      </p>
    </div>
  );
}

PassBuiltinToolsField.propTypes = {
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};
