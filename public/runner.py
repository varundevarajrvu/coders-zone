"""Runs one attempt against one input and records what each line did."""
import io, sys, types

STEPS, SHOW, OUT = 400, 48, 20000
HIDE = (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type)


class TooMuchOutput(Exception):
    pass


class Stopped(BaseException):
    pass


class Out(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > OUT:
            raise TooMuchOutput("Your program printed too much. Is a loop running forever?")
        return super().write(s)


def show(v, deep=True):
    if deep and isinstance(v, (list, tuple)) and len(v) <= 16:
        return [show(x, False) for x in v]  # a short list is drawn as cells
    if isinstance(v, (list, tuple, set, dict, str)) and len(v) > 40:
        return f"{type(v).__name__} of {len(v)}"
    try:
        s = repr(v)
    except Exception:
        s = type(v).__name__
    return s if len(s) <= SHOW else s[: SHOW - 1] + "…"


def attempt(source, stdin, trace=False, stop=False):
    out, steps, waiting, more = Out(), [], {}, False

    def snap(frame):
        return {k: show(v) for k, v in frame.f_locals.items() if not k.startswith("__") and not isinstance(v, HIDE)}

    def watch(frame, event, arg):
        nonlocal more
        name = frame.f_code.co_name
        if frame.f_code.co_filename != "attempt.py" or (name.startswith("<") and name != "<module>"):
            return None  # library code, comprehensions and lambdas are part of one step
        if event == "call":
            waiting.pop(frame.f_back, None)  # don't show a call's answer before the call has run
        if event in ("line", "return"):
            done = waiting.pop(frame, None)
            if done is not None:  # the line before this one has finished: keep what it changed
                steps[done][1:] = [snap(frame), out.tell()]
        if event == "line":
            if len(steps) >= STEPS:
                more = True
                sys.settrace(None)
                if stop:  # an endless loop: end it here and keep the recording
                    raise Stopped
                return None
            waiting[frame] = len(steps)
            steps.append([frame.f_lineno, snap(frame), out.tell()])
        return watch

    real = sys.stdin, sys.stdout
    error = None
    try:
        code = compile(source, "attempt.py", "exec")
        sys.stdin, sys.stdout = io.StringIO(stdin), out
        if trace:
            sys.settrace(watch)
        exec(code, {"__name__": "__main__"})
    except (SystemExit, Stopped):
        pass
    except BaseException as e:
        line = e.lineno if isinstance(e, SyntaxError) else None
        tb = e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == "attempt.py":
                line = tb.tb_lineno
            tb = tb.tb_next
        error = {"line": line, "text": f"{type(e).__name__}: {e.msg if isinstance(e, SyntaxError) else e}"}
    finally:
        sys.settrace(None)
        sys.stdin, sys.stdout = real
    return {"out": out.getvalue(), "error": error, "steps": steps, "more": more}
