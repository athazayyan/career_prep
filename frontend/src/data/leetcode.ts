import { EXTRA_ALGORITHMS } from './study/questions'
import type { Question } from './types'

export interface LCProblem {
  slug: string // leetcode.com/problems/<slug>/
  title: string
  diff: 'Easy' | 'Medium'
}

export interface OwnExercise {
  id: string
  title: string
  prompt: string
  hints: string[]
  solution: string
  complexity: string
}

export interface LCTopic {
  id: string
  week: number
  title: string
  why: string
  idea: string[]
  example: { title: string; code: string; complexity: string }
  exercise: OwnExercise
  problems: LCProblem[]
}

export const LC_TOPICS: LCTopic[] = [
  {
    id: 'complexity', week: 1, title: 'Complexity analysis (Big-O)',
    why: 'Fondasi untuk memilih algoritma dan menjelaskan solusi saat wawancara.',
    idea: [
      'Big-O menyatakan laju pertumbuhan waktu/memori terhadap ukuran input n, mengabaikan konstanta.',
      'Urutan umum: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).',
      'Loop bersarang atas n biasanya O(n²); membagi dua ruang pencarian tiap langkah biasanya O(log n).',
      'Operasi dict/set Python rata-rata O(1); `x in list` O(n); `sort` O(n log n).',
      'Aturan praktis batas input: n ≤ 10⁵ → butuh ≈ O(n log n) atau lebih baik.',
    ],
    example: {
      title: 'Membandingkan O(n²) vs O(n): ada duplikat?',
      code: `def has_dup_slow(nums):            # O(n^2) waktu, O(1) memori
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False

def has_dup_fast(nums):            # O(n) waktu, O(n) memori
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
      complexity: 'Versi set menukar memori O(n) demi waktu O(n). Trade-off ruang-waktu adalah pola paling umum dalam wawancara.',
    },
    exercise: {
      id: 'ex-complexity', title: 'Tentukan kompleksitas',
      prompt: `Berapa kompleksitas waktu fungsi berikut?

def f(n):
    i = 1
    total = 0
    while i < n:
        for j in range(n):
            total += 1
        i *= 2
    return total`,
      hints: ['Hitung berapa kali loop luar berjalan: i berlipat dua setiap iterasi.', 'Loop dalam selalu berjalan n kali, tidak bergantung pada i.'],
      solution: 'Loop luar berjalan ⌈log₂ n⌉ kali, dan loop dalam n kali per iterasi luar. Total O(n log n).',
      complexity: 'O(n log n) waktu, O(1) memori.',
    },
    problems: [],
  },
  {
    id: 'arrays', week: 1, title: 'Arrays & strings',
    why: 'Mayoritas soal Easy dimulai di sini. Kuasai indeks, slicing, dan iterasi.',
    idea: ['Iterasi satu kali sambil memelihara variabel ringkasan (max, min, jumlah berjalan).', 'Prefix sum: pre[i] = sum(nums[:i]) sehingga jumlah subarray O(1).', 'String Python immutable: kumpulkan potongan di list lalu `"".join()` (O(n)), bukan `+=` berulang.'],
    example: {
      title: 'Best time to buy and sell stock (satu transaksi)',
      code: `def max_profit(prices):
    best, low = 0, float('inf')
    for p in prices:
        low = min(low, p)          # harga beli termurah sejauh ini
        best = max(best, p - low)  # untung jika jual hari ini
    return best`,
      complexity: 'O(n) waktu, O(1) memori.',
    },
    exercise: {
      id: 'ex-prefix', title: 'Jumlah subarray dengan prefix sum',
      prompt: 'Diberikan list nums dan banyak query (l, r). Kembalikan jumlah nums[l..r] (inklusif) untuk setiap query. Berapa kompleksitas jika ada q query?',
      hints: ['Bangun array prefix sepanjang n+1 dengan pre[0] = 0.', 'Jumlah nums[l..r] = pre[r+1] − pre[l].'],
      solution: `def range_sums(nums, queries):
    pre = [0]
    for x in nums:
        pre.append(pre[-1] + x)
    return [pre[r + 1] - pre[l] for l, r in queries]`,
      complexity: 'Preprocessing O(n), tiap query O(1), total O(n + q).',
    },
    problems: [
      { slug: 'concatenation-of-array', title: 'Concatenation of Array', diff: 'Easy' },
      { slug: 'best-time-to-buy-and-sell-stock', title: 'Best Time to Buy and Sell Stock', diff: 'Easy' },
      { slug: 'merge-sorted-array', title: 'Merge Sorted Array', diff: 'Easy' },
      { slug: 'running-sum-of-1d-array', title: 'Running Sum of 1d Array', diff: 'Easy' },
      { slug: 'maximum-subarray', title: 'Maximum Subarray', diff: 'Medium' },
      { slug: 'product-of-array-except-self', title: 'Product of Array Except Self', diff: 'Medium' },
    ],
  },
  {
    id: 'hashing', week: 2, title: 'Hash map & set',
    why: 'Mengubah pencarian O(n) menjadi O(1) rata-rata. Pola paling sering muncul.',
    idea: ['Gunakan dict untuk menghitung frekuensi (`collections.Counter`) atau memetakan nilai ke indeks.', 'Pola "complement": cari target − x di map.', 'Kunci grup: tuple/str hasil normalisasi (mis. kata yang diurutkan untuk anagram).'],
    example: {
      title: 'Two Sum',
      code: `def two_sum(nums, target):
    idx = {}                      # nilai -> indeks
    for i, x in enumerate(nums):
        if target - x in idx:
            return [idx[target - x], i]
        idx[x] = i
    return []`,
      complexity: 'O(n) waktu, O(n) memori.',
    },
    exercise: {
      id: 'ex-anagram-group', title: 'Kelompokkan kata berdasarkan huruf',
      prompt: 'Diberikan list kata (huruf kecil a sampai z). Kelompokkan kata-kata yang merupakan anagram satu sama lain.',
      hints: ['Dua kata anagram jika hasil sorted()-nya sama.', 'Gunakan defaultdict(list) dengan kunci tuple(sorted(w)). Alternatif: hitungan 26 huruf sebagai kunci.'],
      solution: `from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups[tuple(sorted(w))].append(w)
    return list(groups.values())`,
      complexity: 'O(n · k log k) dengan k = panjang kata maksimum. Dengan kunci hitungan 26 huruf menjadi O(n · k).',
    },
    problems: [
      { slug: 'contains-duplicate', title: 'Contains Duplicate', diff: 'Easy' },
      { slug: 'valid-anagram', title: 'Valid Anagram', diff: 'Easy' },
      { slug: 'two-sum', title: 'Two Sum', diff: 'Easy' },
      { slug: 'group-anagrams', title: 'Group Anagrams', diff: 'Medium' },
      { slug: 'top-k-frequent-elements', title: 'Top K Frequent Elements', diff: 'Medium' },
      { slug: 'longest-consecutive-sequence', title: 'Longest Consecutive Sequence', diff: 'Medium' },
    ],
  },
  {
    id: 'two-pointers', week: 3, title: 'Two pointers',
    why: 'Mengolah array terurut atau string dari dua sisi tanpa memori tambahan.',
    idea: ['Dua penunjuk dari ujung kiri dan kanan bergerak ke tengah (array terurut, palindrom).', 'Pointer lambat/cepat untuk menulis ulang array in-place.', 'Sering membutuhkan input terurut. Sorting dulu O(n log n) biasanya masih layak.'],
    example: {
      title: 'Two Sum II (array terurut)',
      code: `def two_sum_sorted(nums, target):
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == target:
            return [l + 1, r + 1]
        if s < target:
            l += 1      # butuh jumlah lebih besar
        else:
            r -= 1      # butuh jumlah lebih kecil
    return []`,
      complexity: 'O(n) waktu, O(1) memori.',
    },
    exercise: {
      id: 'ex-move-zeros', title: 'Pindahkan nol ke akhir (in-place)',
      prompt: 'Pindahkan semua 0 di list ke akhir sambil mempertahankan urutan relatif elemen bukan nol. Lakukan in-place.',
      hints: ['Pointer `w` menandai posisi tulis berikutnya untuk elemen bukan nol.', 'Iterasi dengan `i`. Saat nums[i] != 0, tukar nums[w] dan nums[i], lalu w += 1.'],
      solution: `def move_zeroes(nums):
    w = 0
    for i in range(len(nums)):
        if nums[i] != 0:
            nums[w], nums[i] = nums[i], nums[w]
            w += 1`,
      complexity: 'O(n) waktu, O(1) memori.',
    },
    problems: [
      { slug: 'valid-palindrome', title: 'Valid Palindrome', diff: 'Easy' },
      { slug: 'move-zeroes', title: 'Move Zeroes', diff: 'Easy' },
      { slug: 'two-sum-ii-input-array-is-sorted', title: 'Two Sum II - Input Array Is Sorted', diff: 'Medium' },
      { slug: '3sum', title: '3Sum', diff: 'Medium' },
      { slug: 'container-with-most-water', title: 'Container With Most Water', diff: 'Medium' },
    ],
  },
  {
    id: 'sliding-window', week: 4, title: 'Sliding window',
    why: 'Untuk subarray/substring kontigu dengan syarat tertentu.',
    idea: ['Perluas jendela dengan `r`. Saat syarat dilanggar, sempitkan dengan `l`.', 'Pelihara state jendela (jumlah, Counter, set) secara inkremental.', 'Setiap elemen masuk dan keluar paling banyak sekali, jadi O(n).'],
    example: {
      title: 'Longest substring without repeating characters',
      code: `def length_of_longest_substring(s):
    last = {}           # karakter -> indeks terakhir
    l = best = 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= l:
            l = last[ch] + 1
        last[ch] = r
        best = max(best, r - l + 1)
    return best`,
      complexity: 'O(n) waktu, O(min(n, alfabet)) memori.',
    },
    exercise: {
      id: 'ex-window-sum', title: 'Rata-rata maksimum jendela tetap k',
      prompt: 'Diberikan nums dan k. Kembalikan jumlah maksimum dari subarray kontigu sepanjang tepat k.',
      hints: ['Hitung jumlah k elemen pertama.', 'Geser: tambah nums[i], kurangi nums[i−k], lalu perbarui maksimum.'],
      solution: `def max_sum_k(nums, k):
    cur = sum(nums[:k])
    best = cur
    for i in range(k, len(nums)):
        cur += nums[i] - nums[i - k]
        best = max(best, cur)
    return best`,
      complexity: 'O(n) waktu, O(1) memori.',
    },
    problems: [
      { slug: 'maximum-average-subarray-i', title: 'Maximum Average Subarray I', diff: 'Easy' },
      { slug: 'longest-substring-without-repeating-characters', title: 'Longest Substring Without Repeating Characters', diff: 'Medium' },
      { slug: 'longest-repeating-character-replacement', title: 'Longest Repeating Character Replacement', diff: 'Medium' },
      { slug: 'permutation-in-string', title: 'Permutation in String', diff: 'Medium' },
    ],
  },
  {
    id: 'stack-queue', week: 5, title: 'Stack & queue',
    why: 'Untuk struktur bersarang (kurung), evaluasi ekspresi, dan "elemen berikutnya yang lebih besar".',
    idea: ['Stack = list Python (append/pop di ujung O(1)).', 'Queue = collections.deque (popleft O(1)). Jangan pakai list.pop(0) yang O(n).', 'Monotonic stack: simpan indeks dengan nilai menurun untuk mencari next greater element.'],
    example: {
      title: 'Valid parentheses',
      code: `def is_valid(s):
    pair = {')': '(', ']': '[', '}': '{'}
    st = []
    for ch in s:
        if ch in pair:
            if not st or st.pop() != pair[ch]:
                return False
        else:
            st.append(ch)
    return not st`,
      complexity: 'O(n) waktu, O(n) memori.',
    },
    exercise: {
      id: 'ex-daily-temp', title: 'Berapa hari sampai suhu lebih hangat',
      prompt: 'Untuk setiap hari i, berapa hari menunggu sampai suhu lebih tinggi? Tulis 0 jika tidak ada.',
      hints: ['Simpan indeks hari yang belum menemukan jawaban di stack.', 'Saat suhu hari ini lebih tinggi dari puncak stack, pop dan isi jawabannya (i − indeks).'],
      solution: `def daily_temperatures(t):
    ans = [0] * len(t)
    st = []  # indeks dengan suhu menurun
    for i, x in enumerate(t):
        while st and t[st[-1]] < x:
            j = st.pop()
            ans[j] = i - j
        st.append(i)
    return ans`,
      complexity: 'O(n) waktu (tiap indeks di-push/pop sekali), O(n) memori.',
    },
    problems: [
      { slug: 'valid-parentheses', title: 'Valid Parentheses', diff: 'Easy' },
      { slug: 'implement-queue-using-stacks', title: 'Implement Queue using Stacks', diff: 'Easy' },
      { slug: 'min-stack', title: 'Min Stack', diff: 'Medium' },
      { slug: 'evaluate-reverse-polish-notation', title: 'Evaluate Reverse Polish Notation', diff: 'Medium' },
      { slug: 'daily-temperatures', title: 'Daily Temperatures', diff: 'Medium' },
    ],
  },
  {
    id: 'linked-list', week: 6, title: 'Linked list',
    why: 'Melatih manipulasi pointer dan edge case (head null, satu node).',
    idea: ['Gunakan node "dummy" di depan untuk menyederhanakan penghapusan/penggabungan.', 'Fast & slow pointer: deteksi siklus, cari tengah list.', 'Gambar 3 node di kertas sebelum menulis kode pembalikan pointer.'],
    example: {
      title: 'Reverse linked list (iteratif)',
      code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reverse_list(head):
    prev = None
    cur = head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev`,
      complexity: 'O(n) waktu, O(1) memori.',
    },
    exercise: {
      id: 'ex-middle', title: 'Node tengah',
      prompt: 'Kembalikan node tengah linked list. Jika ada dua tengah, kembalikan yang kedua.',
      hints: ['Gunakan dua pointer: slow maju 1 langkah, fast maju 2 langkah.', 'Saat fast mencapai akhir, slow berada di tengah.'],
      solution: `def middle_node(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow`,
      complexity: 'O(n) waktu, O(1) memori.',
    },
    problems: [
      { slug: 'reverse-linked-list', title: 'Reverse Linked List', diff: 'Easy' },
      { slug: 'merge-two-sorted-lists', title: 'Merge Two Sorted Lists', diff: 'Easy' },
      { slug: 'linked-list-cycle', title: 'Linked List Cycle', diff: 'Easy' },
      { slug: 'middle-of-the-linked-list', title: 'Middle of the Linked List', diff: 'Easy' },
      { slug: 'remove-nth-node-from-end-of-list', title: 'Remove Nth Node From End of List', diff: 'Medium' },
    ],
  },
  {
    id: 'binary-search', week: 7, title: 'Binary search',
    why: 'O(log n) pada data terurut, dan "binary search on answer" untuk soal optimasi.',
    idea: ['Invarian: jawaban selalu di [lo, hi]. Tentukan kondisi berhenti dengan jelas.', 'Template aman: `while lo < hi: mid = (lo + hi) // 2` lalu cari batas kiri pertama yang memenuhi syarat.', 'Binary search on answer: jika fungsi cek monoton (bisa/tidak), cari nilai minimum yang memenuhi.'],
    example: {
      title: 'Batas kiri pertama yang memenuhi (lower bound)',
      code: `def lower_bound(nums, target):
    lo, hi = 0, len(nums)       # hi eksklusif
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo  # indeks pertama dengan nums[i] >= target`,
      complexity: 'O(log n) waktu, O(1) memori.',
    },
    exercise: {
      id: 'ex-sqrt', title: 'Akar kuadrat bulat',
      prompt: 'Kembalikan ⌊√x⌋ untuk bilangan bulat x ≥ 0 tanpa memakai fungsi sqrt.',
      hints: ['Cari bilangan terbesar m dengan m*m ≤ x.', 'Ruang pencarian [0, x]. Kondisi m*m ≤ x monoton (benar lalu salah).'],
      solution: `def my_sqrt(x):
    lo, hi = 0, x
    while lo < hi:
        mid = (lo + hi + 1) // 2   # bias ke atas agar tidak loop
        if mid * mid <= x:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      complexity: 'O(log x) waktu, O(1) memori.',
    },
    problems: [
      { slug: 'binary-search', title: 'Binary Search', diff: 'Easy' },
      { slug: 'search-insert-position', title: 'Search Insert Position', diff: 'Easy' },
      { slug: 'search-a-2d-matrix', title: 'Search a 2D Matrix', diff: 'Medium' },
      { slug: 'koko-eating-bananas', title: 'Koko Eating Bananas', diff: 'Medium' },
      { slug: 'find-minimum-in-rotated-sorted-array', title: 'Find Minimum in Rotated Sorted Array', diff: 'Medium' },
    ],
  },
  {
    id: 'trees-heaps', week: 8, title: 'Trees & heaps',
    why: 'Rekursi pada struktur hierarkis, dan heap untuk top-k atau prioritas.',
    idea: ['DFS rekursif: definisikan apa yang dikembalikan fungsi untuk subtree, lalu gabungkan hasil kiri dan kanan.', 'BFS dengan deque untuk level order.', 'BST: inorder menghasilkan urutan terurut.', 'heapq adalah min-heap. Untuk top-k terbesar, pelihara min-heap berukuran k.'],
    example: {
      title: 'Kedalaman maksimum & k terbesar',
      code: `import heapq

def max_depth(root):
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))

def kth_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)   # buang yang terkecil
    return h[0]`,
      complexity: 'max_depth: O(n) waktu, O(h) stack. kth_largest: O(n log k) waktu, O(k) memori.',
    },
    exercise: {
      id: 'ex-validate-bst', title: 'Validasi BST',
      prompt: 'Periksa apakah binary tree adalah BST yang valid (kiri < node < kanan untuk seluruh subtree).',
      hints: ['Mengecek anak langsung saja tidak cukup. Bawa batas (low, high) ke rekursi.', 'Ke kiri: high = node.val. Ke kanan: low = node.val.'],
      solution: `def is_valid_bst(root, low=float('-inf'), high=float('inf')):
    if not root:
        return True
    if not (low < root.val < high):
        return False
    return (is_valid_bst(root.left, low, root.val) and
            is_valid_bst(root.right, root.val, high))`,
      complexity: 'O(n) waktu, O(h) memori stack.',
    },
    problems: [
      { slug: 'maximum-depth-of-binary-tree', title: 'Maximum Depth of Binary Tree', diff: 'Easy' },
      { slug: 'invert-binary-tree', title: 'Invert Binary Tree', diff: 'Easy' },
      { slug: 'same-tree', title: 'Same Tree', diff: 'Easy' },
      { slug: 'last-stone-weight', title: 'Last Stone Weight', diff: 'Easy' },
      { slug: 'binary-tree-level-order-traversal', title: 'Binary Tree Level Order Traversal', diff: 'Medium' },
      { slug: 'validate-binary-search-tree', title: 'Validate Binary Search Tree', diff: 'Medium' },
      { slug: 'kth-largest-element-in-an-array', title: 'Kth Largest Element in an Array', diff: 'Medium' },
    ],
  },
  {
    id: 'graphs', week: 9, title: 'Graph traversal (BFS/DFS)',
    why: 'Grid, jaringan, dependensi. Selaras dengan nilai A Teori Graf Anda.',
    idea: ['Representasi adjacency list: dict node ke list tetangga.', 'BFS (deque) untuk jarak terpendek pada graf tak berbobot. DFS untuk eksplorasi dan komponen.', 'Selalu tandai visited saat memasukkan ke antrean, bukan saat mengeluarkan.', 'Topological sort (Kahn) untuk deteksi siklus pada graf berarah (course schedule).'],
    example: {
      title: 'Number of islands (BFS pada grid)',
      code: `from collections import deque

def num_islands(grid):
    R, C = len(grid), len(grid[0])
    seen = set()
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == '1' and (r, c) not in seen:
                count += 1
                q = deque([(r, c)])
                seen.add((r, c))
                while q:
                    x, y = q.popleft()
                    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < R and 0 <= ny < C and grid[nx][ny] == '1' and (nx, ny) not in seen:
                            seen.add((nx, ny))
                            q.append((nx, ny))
    return count`,
      complexity: 'O(R·C) waktu dan memori.',
    },
    exercise: {
      id: 'ex-course', title: 'Bisakah semua mata kuliah diselesaikan?',
      prompt: 'Ada n mata kuliah dan daftar prasyarat [a, b] (b harus sebelum a). Tentukan apakah semua bisa diselesaikan (tidak ada siklus).',
      hints: ['Hitung indegree tiap node. Masukkan node dengan indegree 0 ke antrean.', 'Setiap kali pop, kurangi indegree tetangga. Jika jumlah node yang diproses = n, tidak ada siklus.'],
      solution: `from collections import deque, defaultdict

def can_finish(n, prereq):
    g = defaultdict(list)
    indeg = [0] * n
    for a, b in prereq:
        g[b].append(a)
        indeg[a] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    done = 0
    while q:
        u = q.popleft()
        done += 1
        for v in g[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return done == n`,
      complexity: 'O(V + E) waktu dan memori.',
    },
    problems: [
      { slug: 'flood-fill', title: 'Flood Fill', diff: 'Easy' },
      { slug: 'number-of-islands', title: 'Number of Islands', diff: 'Medium' },
      { slug: 'clone-graph', title: 'Clone Graph', diff: 'Medium' },
      { slug: 'rotting-oranges', title: 'Rotting Oranges', diff: 'Medium' },
      { slug: 'course-schedule', title: 'Course Schedule', diff: 'Medium' },
    ],
  },
  {
    id: 'backtracking', week: 10, title: 'Recursion & backtracking',
    why: 'Membangkitkan semua kombinasi/permutasi dengan pruning.',
    idea: ['Template: pilih, rekursi, batalkan pilihan (undo).', 'Gambar pohon keputusan. Kedalaman = jumlah keputusan.', 'Kompleksitas sering eksponensial (2ⁿ, n!), dan itu wajar untuk soal ini.'],
    example: {
      title: 'Subsets',
      code: `def subsets(nums):
    res, cur = [], []
    def bt(i):
        if i == len(nums):
            res.append(cur[:])
            return
        cur.append(nums[i])   # ambil
        bt(i + 1)
        cur.pop()             # batal ambil
        bt(i + 1)             # lewati
    bt(0)
    return res`,
      complexity: 'O(n · 2ⁿ) waktu (2ⁿ subset, masing-masing disalin O(n)).',
    },
    exercise: {
      id: 'ex-combsum', title: 'Kombinasi berjumlah target',
      prompt: 'Diberikan kandidat bilangan positif berbeda dan target. Kembalikan semua kombinasi unik yang jumlahnya = target. Setiap kandidat boleh dipakai berulang.',
      hints: ['Agar kombinasi tidak duplikat, rekursi mulai dari indeks i yang sama (boleh ulang), bukan dari 0.', 'Pangkas jika sisa < 0.'],
      solution: `def combination_sum(cands, target):
    res, cur = [], []
    def bt(i, rem):
        if rem == 0:
            res.append(cur[:]); return
        if rem < 0 or i == len(cands):
            return
        cur.append(cands[i]); bt(i, rem - cands[i]); cur.pop()  # pakai lagi
        bt(i + 1, rem)                                          # lewati
    bt(0, target)
    return res`,
      complexity: 'Eksponensial terhadap target/min(cands). Pruning memangkas banyak cabang.',
    },
    problems: [
      { slug: 'subsets', title: 'Subsets', diff: 'Medium' },
      { slug: 'permutations', title: 'Permutations', diff: 'Medium' },
      { slug: 'combination-sum', title: 'Combination Sum', diff: 'Medium' },
      { slug: 'letter-combinations-of-a-phone-number', title: 'Letter Combinations of a Phone Number', diff: 'Medium' },
    ],
  },
  {
    id: 'dp', week: 11, title: 'Dynamic programming dasar',
    why: 'Masalah optimasi atau penghitungan dengan subproblem yang tumpang tindih.',
    idea: ['Langkah: definisikan state dp[i], tentukan transisi, base case, urutan pengisian, dan jawaban.', 'Mulai dari rekursi + memo (`functools.cache`), lalu ubah ke tabel bila perlu.', 'Optimasi memori: jika dp[i] hanya bergantung pada dp[i-1] dan dp[i-2], cukup simpan 2 variabel.'],
    example: {
      title: 'House robber',
      code: `def rob(nums):
    take, skip = 0, 0          # terbaik jika rumah sebelumnya diambil / dilewati
    for x in nums:
        take, skip = skip + x, max(take, skip)
    return max(take, skip)`,
      complexity: 'O(n) waktu, O(1) memori.',
    },
    exercise: {
      id: 'ex-coin', title: 'Koin minimum',
      prompt: 'Diberikan denominasi koin dan amount. Kembalikan jumlah koin minimum untuk membentuk amount, atau −1 jika tidak mungkin.',
      hints: ['State: dp[a] = koin minimum untuk jumlah a.', 'Transisi: dp[a] = min(dp[a − c] + 1) untuk setiap koin c ≤ a. Base: dp[0] = 0.'],
      solution: `def coin_change(coins, amount):
    INF = float('inf')
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != INF else -1`,
      complexity: 'O(amount · jumlah koin) waktu, O(amount) memori.',
    },
    problems: [
      { slug: 'climbing-stairs', title: 'Climbing Stairs', diff: 'Easy' },
      { slug: 'min-cost-climbing-stairs', title: 'Min Cost Climbing Stairs', diff: 'Easy' },
      { slug: 'house-robber', title: 'House Robber', diff: 'Medium' },
      { slug: 'coin-change', title: 'Coin Change', diff: 'Medium' },
      { slug: 'unique-paths', title: 'Unique Paths', diff: 'Medium' },
      { slug: 'longest-increasing-subsequence', title: 'Longest Increasing Subsequence', diff: 'Medium' },
    ],
  },
]

export const qLC: Question[] = [
  { id: 'lc-q1', bank: 'lc', topic: 'Complexity', difficulty: 'easy', prompt: 'Kompleksitas `x in s` jika s adalah set Python (rata-rata)?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 0, explanation: 'Set berbasis hash table, sehingga lookup rata-rata O(1). Kasus terburuk teoretis O(n).' },
  { id: 'lc-q2', bank: 'lc', topic: 'Complexity', difficulty: 'easy', prompt: 'Kompleksitas `nums.pop(0)` pada list Python berukuran n?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, explanation: 'Semua elemen bergeser satu posisi, jadi O(n). Gunakan deque.popleft() untuk O(1).' },
  { id: 'lc-q3', bank: 'lc', topic: 'Complexity', difficulty: 'medium', prompt: 'n ≤ 2·10⁵. Pendekatan mana yang paling mungkin lolos batas waktu umum?', options: ['O(n²)', 'O(n log n)', 'O(2ⁿ)', 'O(n³)'], answer: 1, explanation: 'O(n²) ≈ 4·10¹⁰ operasi, terlalu lambat. O(n log n) ≈ 3,5·10⁶, aman.' },
  { id: 'lc-q4', bank: 'lc', topic: 'Pola', difficulty: 'medium', prompt: 'Soal: "panjang substring terpanjang dengan paling banyak 2 karakter berbeda". Pola yang paling cocok?', options: ['Binary search', 'Sliding window + Counter', 'Backtracking', 'Heap'], answer: 1, explanation: 'Substring kontigu dengan syarat pada isi jendela adalah ciri sliding window. Counter melacak jumlah karakter berbeda.' },
  { id: 'lc-q5', bank: 'lc', topic: 'Pola', difficulty: 'medium', prompt: 'Jarak terpendek di grid tanpa bobot dari sel S ke T. Algoritma yang tepat?', options: ['DFS', 'BFS', 'Dijkstra wajib', 'DP 1D'], answer: 1, explanation: 'Pada graf tak berbobot, BFS menemukan jarak terpendek. DFS tidak menjamin jarak minimum.' },
  { id: 'lc-q6', bank: 'lc', topic: 'Pola', difficulty: 'easy', prompt: 'Mencari pasangan yang jumlahnya target pada array TIDAK terurut dalam O(n). Struktur data?', options: ['Stack', 'Hash map', 'Heap', 'Linked list'], answer: 1, explanation: 'Simpan nilai yang sudah dilihat di hash map, lalu cek complement (target − x) dalam O(1).' },
  { id: 'lc-q7', bank: 'lc', topic: 'DP', difficulty: 'medium', prompt: 'Untuk Climbing Stairs (naik 1 atau 2 anak tangga), dp[i] = ?', options: ['dp[i−1] · dp[i−2]', 'dp[i−1] + dp[i−2]', 'max(dp[i−1], dp[i−2])', 'dp[i−1] + 1'], answer: 1, explanation: 'Langkah terakhir ke anak tangga i berasal dari i−1 atau i−2, sehingga jumlah caranya dijumlahkan.' },
  { id: 'lc-q8', bank: 'lc', topic: 'Trees & heaps', difficulty: 'medium', prompt: 'Mencari k elemen terbesar dari n elemen dengan min-heap berukuran k memiliki kompleksitas…', options: ['O(n)', 'O(n log k)', 'O(k log n)', 'O(n²)'], answer: 1, explanation: 'n kali push/pop pada heap berukuran ≤ k, masing-masing O(log k).' },
  { id: 'lc-q9', bank: 'lc', topic: 'Binary search', difficulty: 'hard', prompt: 'Kapan "binary search on answer" dapat dipakai?', options: ['Saat array tidak terurut', 'Saat fungsi cek "apakah nilai x cukup?" bersifat monoton terhadap x', 'Saat input berupa graf', 'Selalu bisa dipakai'], answer: 1, explanation: 'Contoh Koko Eating Bananas: jika kecepatan k cukup, semua k′ > k juga cukup (monoton). Maka cari k minimum dengan binary search.' },
  { id: 'lc-q10', bank: 'lc', topic: 'SQL', difficulty: 'medium', prompt: 'Query untuk mendapatkan departemen dengan rata-rata gaji > 10 juta:', options: ['SELECT dept FROM emp WHERE AVG(salary) > 10000000 GROUP BY dept', 'SELECT dept FROM emp GROUP BY dept HAVING AVG(salary) > 10000000', 'SELECT dept, AVG(salary) FROM emp HAVING salary > 10000000', 'SELECT dept FROM emp ORDER BY AVG(salary) > 10000000'], answer: 1, explanation: 'Filter atas hasil agregasi memakai HAVING setelah GROUP BY. WHERE memfilter baris sebelum agregasi dan tidak boleh berisi fungsi agregat.' },
  { id: 'lc-q11', bank: 'lc', topic: 'SQL', difficulty: 'medium', prompt: 'Fungsi window untuk memberi peringkat gaji per departemen tanpa melompati angka saat ada nilai sama:', options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE()'], answer: 2, explanation: 'DENSE_RANK memberi 1,1,2. RANK memberi 1,1,3. ROW_NUMBER selalu unik 1,2,3. Pakai OVER (PARTITION BY dept ORDER BY salary DESC).' },
  { id: 'lc-q12', bank: 'lc', topic: 'SQL', difficulty: 'easy', prompt: 'LEFT JOIN tabel A ke B mengembalikan…', options: ['Hanya baris yang cocok di kedua tabel', 'Semua baris A, beserta kolom B yang cocok (NULL jika tidak ada)', 'Semua baris B saja', 'Produk Kartesius A × B'], answer: 1, explanation: 'LEFT JOIN mempertahankan semua baris tabel kiri. Kolom dari tabel kanan berisi NULL bila tidak ada pasangan.' },
  ...EXTRA_ALGORITHMS,
]
