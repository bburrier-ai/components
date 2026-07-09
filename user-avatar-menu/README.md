# User avatar menu

Top navigation with static links and menu toggled by avatar (photo or generative sketch). Menu supports context switching. On mobile, header nav links move into the menu.

## Use

```html
<div id="nav"></div>
<script type="module">
  import * as UserAvatarMenu from './path/to/user-avatar-menu.js';

  // Render and add the menu to a 'nav' container
  document.getElementById('nav').innerHTML = UserAvatarMenu.html({
    avatarSrc: 'https://example.com/user.jpg',
    contexts: [
      { label: 'Personal', value: 'personal' },
      { label: 'Work', value: 'work' }
    ],
    currentContext: 'personal'
  });

  // Apply interactive behavior (context switching, sign out, etc)
  UserAvatarMenu.apply({
    avatarSrc: 'https://example.com/user.jpg',
    contexts: [
      { label: 'Personal', value: 'personal' },
      { label: 'Work', value: 'work' }
    ],
    currentContext: 'personal',
    onContextChange: (ctx) => console.log('Switched context:', ctx),
    onSignOut: () => console.log('Signed out')
  });
</script>
```

## API


| Method                                  | Purpose                                             |
| --------------------------------------- | --------------------------------------------------- |
| `UserAvatarMenu.html(options)`          | Nav + menu HTML string                              |
| `UserAvatarMenu.menuHtml(options)`      | Menu `<details>` only                               |
| `UserAvatarMenu.apply(options)`         | Bind identity, avatar, contexts, nav sync, sign out |
| `UserAvatarMenu.syncNav()`              | Copy desktop nav links into mobile menu             |
| `UserAvatarMenu.renderAvatars(options)` | Update avatar photos or sketches                    |


`apply` options: {`avatarSrc`, `avatarFillColors`, `onContextChange`, `onSignOut` }