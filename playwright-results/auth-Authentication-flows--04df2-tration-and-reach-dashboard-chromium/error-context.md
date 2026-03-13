# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e5]:
    - generic [ref=e6]: TestyChecker
    - heading "Create your account" [level=2] [ref=e7]
  - generic [ref=e11]:
    - generic [ref=e12]:
      - generic [ref=e13]:
        - generic [ref=e14]: Full Name
        - textbox "John Doe" [ref=e15]
      - generic [ref=e16]:
        - generic [ref=e17]: Email
        - textbox "you@example.com" [ref=e18]
      - generic [ref=e19]:
        - generic [ref=e20]: Password
        - textbox "Min 8 characters" [ref=e21]
      - button "Continue" [ref=e22] [cursor=pointer]
    - paragraph [ref=e23]:
      - text: Already have an account?
      - link "Sign in" [ref=e24] [cursor=pointer]:
        - /url: /login
```