// Famous code snippets taken (for educational purposes) from open-source
// GitHub repositories. Each entry links back to its source so users can
// review the original license. Keep snippets short enough for a typing test.

export const snippets = [
  {
    id: 'react-compiler-runtime',
    name: 'React Compiler Runtime',
    language: 'typescript',
    url: 'https://github.com/facebook/react/blob/main/compiler/packages/react-compiler-runtime/src/index.ts',
    code: `export function $dispatcherGuard(kind: GuardKind) {
  const curr = ReactSecretInternals.ReactCurrentDispatcher.current;
  if (kind === GuardKind.PushGuardContext) {
    // Push before checking invariant or errors
    guardFrames.push(curr);

    if (guardFrames.length === 1) {
      // save if we're the first guard on the stack
      originalDispatcher = curr;
    }
  }
}`,
  },
  {
    id: 'rust-lang-parser',
    name: 'Rust Lang Parser',
    language: 'rust',
    url: 'https://github.com/rust-lang/rust/blob/master/compiler/rustc_parse/src/parser/mod.rs',
    code: `fn new_parser_from_source_file(
    psess: &ParseSess,
    source_file: Arc<SourceFile>,
    strip_tokens: StripTokens,
) -> Result<Parser<'_>, Vec<Diag<'_>>> {
    let end_pos = source_file.end_position();
    let stream = source_file_to_stream(psess);
    let mut parser = Parser::new(psess);
    if parser.token == token::Eof {
        parser.token.span = Span::new();
    }
    Ok(parser)
}`,
  },
  {
    id: 'go-sort-quicksort',
    name: 'Go Sort QuickSort',
    language: 'go',
    url: 'https://github.com/golang/go/blob/master/src/sort/sort.go',
    code: `func quickSort(data Interface, a, b, maxDepth int) {
	for b-a > 12 {
		if maxDepth == 0 {
			heapSort(data, a, b)
			return
		}
		maxDepth--
		mlo, mhi := doPivot(data, a, b)
		if mlo-a < b-mhi {
			quickSort(data, a, mlo, maxDepth)
			a = mhi
		} else {
			quickSort(data, mhi, b, maxDepth)
			b = mlo
		}
	}
}`,
  },
  {
    id: 'linux-list-add',
    name: 'Linux Kernel List',
    language: 'c',
    url: 'https://github.com/torvalds/linux/blob/master/include/linux/list.h',
    code: `static inline void __list_add(struct list_head *new,
			      struct list_head *prev,
			      struct list_head *next)
{
	if (!__list_add_valid(new, prev, next))
		return;

	next->prev = new;
	new->next = next;
	new->prev = prev;
	WRITE_ONCE(prev->next, new);
}`,
  },
  {
    id: 'vue-reactive-effect',
    name: 'Vue Reactive Effect',
    language: 'typescript',
    url: 'https://github.com/vuejs/core/blob/main/packages/reactivity/src/effect.ts',
    code: `export function effect<T = any>(
  fn: () => T,
  options?: ReactiveEffectOptions,
): ReactiveEffectRunner<T> {
  if ((fn as ReactiveEffectRunner).effect instanceof ReactiveEffect) {
    fn = (fn as ReactiveEffectRunner).effect.fn;
  }

  const e = new ReactiveEffect(fn);
  if (options) {
    extend(e, options);
  }
  return e.run.bind(e) as ReactiveEffectRunner;
}`,
  },
]
