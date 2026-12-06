import sys
tpl, data, out = sys.argv[1:4]
open(out, "w").write(open(tpl).read().replace("__DATA__", open(data).read()))
