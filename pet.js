// A little floppy-eared dog (Wu's drawing) that follows the pointer around every page.
// Moods: idle (blinks, eyes follow the pointer), walk, shy (pointer resting on it),
// excited (pointer over a mirror or a button), happy (clicked), pout (clicked too often),
// dizzy (pointer whirled around fast), sleepy / asleep (no movement for a while),
// surprised (woken up).
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const pet = document.createElement('div');
  pet.className = 'pet';
  pet.dataset.mood = 'idle';
  pet.setAttribute('aria-hidden', 'true');
  pet.innerHTML = `
    <div class="pet-shadow"></div>
    <div class="pet-hop">
      <div class="pet-lean">
        <svg class="pet-svg" viewBox="40 40 780 740">
          <defs>
            <filter id="pet-fuzz" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="3" result="n"/>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
            <filter id="pet-fur" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="8" result="n"/>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="d"/>
              <feTurbulence type="fractalNoise" baseFrequency="1.6 .5" numOctaves="2" seed="5" result="g"/>
              <feColorMatrix in="g" type="matrix" values="0 0 0 0 .55  0 0 0 0 .48  0 0 0 0 .66  0 0 0 .9 -.36" result="grain"/>
              <feComposite in="grain" in2="d" operator="in" result="grainIn"/>
              <feMerge><feMergeNode in="d"/><feMergeNode in="grainIn"/></feMerge>
            </filter>
            <radialGradient id="pet-soft" cx="40%" cy="30%" r="75%">
              <stop offset="0" stop-color="#ffffff"/>
              <stop offset=".7" stop-color="#fbf7fc"/>
              <stop offset="1" stop-color="#e8dcef"/>
            </radialGradient>
          </defs>
          <path class="pet-ball" d="M546 760C543 759 540 758 533 758C526 758 522 758 519 756C516 755 511 754 508 754C504 753 500 752 498 751C496 750 493 749 491 749C484 749 473 744 466 738C463 734 459 732 458 732C456 732 446 736 428 744C420 748 415 749 412 749C409 749 406 750 404 751C398 754 363 754 356 751C353 749 350 749 340 749C329 749 326 749 323 747C322 746 318 745 314 745C311 744 307 743 305 742C303 741 300 740 300 740C299 740 296 738 294 736C291 734 288 732 286 731C285 730 283 729 282 727C282 726 280 723 278 721C272 716 268 702 268 694C269 689 271 680 274 674C286 652 291 641 291 639C291 638 292 635 293 632C294 626 294 624 286 621C283 620 278 616 271 609C262 600 260 598 259 594C258 592 257 588 256 585C255 583 254 580 254 579C254 578 253 574 252 570C249 561 249 528 252 522C253 520 254 516 254 514C254 511 255 508 256 505C259 500 259 499 254 496C252 494 249 494 243 493C238 493 233 492 232 491C231 491 228 490 225 489C222 488 218 487 216 486C213 485 211 484 209 484C207 484 199 480 178 470C167 465 161 460 157 453C156 451 154 448 152 447C151 446 149 442 147 438L144 432L143 413C143 396 143 394 145 390C146 388 147 386 147 384C147 383 148 380 149 377C151 374 152 370 153 368C154 366 155 363 157 362C158 361 160 357 162 355C163 353 166 349 168 346C172 342 172 342 169 342C168 342 166 341 164 340C162 339 157 339 149 338C140 338 136 337 133 336C131 335 128 334 125 334C120 334 108 329 103 325C101 323 98 321 96 320C92 319 80 308 79 303C78 302 76 298 74 296C69 291 65 283 65 277C64 274 63 270 62 268C59 261 59 235 62 228C63 225 64 219 65 215C65 211 66 206 67 204C68 202 69 199 69 198C69 195 83 168 88 163C89 162 91 158 92 156C94 153 103 144 115 132C141 107 142 106 148 102C151 101 158 97 163 93C175 85 192 77 195 77C197 77 199 76 202 75C204 74 210 73 215 72C220 72 225 71 228 70C234 67 279 67 284 70C288 73 301 73 308 70C312 69 317 68 321 68C325 68 329 67 332 66C334 65 340 64 344 64C349 63 355 62 358 61C365 59 476 59 483 61C486 63 491 63 501 64C511 64 516 65 519 66C522 67 526 68 532 68C537 68 541 69 543 70C545 70 551 72 555 73C559 73 565 75 567 76C570 77 574 77 589 77C606 77 608 77 613 79C616 80 621 81 624 81C628 81 633 82 638 84C641 85 645 86 647 86C648 86 650 87 652 88C654 89 658 90 660 90C662 91 665 91 665 92C666 92 671 95 677 97C688 102 698 107 724 120C740 128 741 128 751 139C757 145 763 151 764 153C765 154 768 158 771 161C774 164 777 169 778 172C780 174 783 180 785 184C787 189 790 195 791 197C791 200 793 204 793 206C794 207 795 212 796 216C796 219 797 224 798 226C801 235 802 276 798 284C798 286 796 290 796 294C795 298 793 304 788 314C781 327 781 328 770 338C760 348 758 350 744 357C742 358 738 359 736 360C733 361 729 362 727 363C725 364 721 365 719 365L716 366L718 368C720 370 721 372 721 373C722 374 723 376 725 378C729 382 731 386 731 391C731 393 732 396 733 399C735 404 735 417 733 422C732 423 731 427 731 430C731 439 715 466 709 466C709 466 706 468 703 470C700 472 692 476 684 480L670 487L676 491C679 493 684 496 686 497C692 500 707 515 708 518C709 520 710 523 712 525C716 529 721 539 722 545C722 548 723 552 724 554C727 558 727 594 724 599C723 601 722 604 722 606C721 609 719 612 718 614C716 616 714 619 713 620C708 630 689 641 669 646C667 646 667 646 669 650C671 656 673 659 677 663C679 665 680 668 680 668C680 669 682 672 684 675C688 680 689 681 689 685C689 688 690 691 691 694C695 700 695 711 692 719C690 722 689 726 689 727C689 728 687 731 685 735C682 740 681 742 676 744C673 746 669 748 668 749C664 753 652 758 648 758C645 758 642 759 639 760C633 763 552 763 546 760Z" fill="url(#pet-soft)" filter="url(#pet-fur)"/>
          <g class="pet-ink" filter="url(#pet-fuzz)">
            <path d="M547 759C544 758 541 757 534 757C527 757 523 757 520 755C517 754 512 753 509 753C505 752 501 751 499 750C497 749 494 748 492 748C485 748 474 743 467 737C463 732 460 731 458 731C455 731 447 734 427 743C419 747 414 748 411 748C408 748 405 749 403 750C397 753 364 753 358 750C354 748 351 748 340 748C330 748 327 748 324 746C323 745 319 744 315 744C312 743 308 742 306 741C304 740 301 739 301 739C300 739 297 737 295 735C292 733 289 731 287 730C286 729 284 728 283 726C283 725 281 722 279 720C274 715 269 701 269 694C270 690 273 681 275 675C286 654 292 642 292 641C292 640 293 636 294 632C296 625 295 624 287 620C284 619 279 615 272 608C263 599 261 597 260 593C259 591 258 587 257 584C256 582 255 579 255 578C255 577 254 573 253 569C250 560 250 529 253 523C254 521 255 517 255 515C255 511 257 506 260 500C261 497 253 493 244 492C239 492 234 491 233 490C232 490 229 489 226 488C223 487 219 486 217 485C214 484 212 483 210 483C208 483 200 479 179 469C168 464 162 459 158 452C157 450 155 447 153 446C152 445 150 441 148 437L144 430L144 413C144 397 144 394 146 391C147 389 148 387 148 385C148 384 149 381 150 378C152 375 153 371 154 369C155 367 156 364 158 363C159 362 161 358 163 356C164 354 167 349 170 346L174 342L170 341C168 341 165 340 164 339C163 338 157 338 150 337C141 337 137 336 134 335C132 334 129 333 126 333C121 333 109 328 104 324C102 322 99 320 97 319C93 318 81 307 80 302C79 301 77 297 75 295C70 290 66 282 66 276C65 273 64 269 63 267C60 260 60 236 63 229C64 226 65 220 66 216C66 212 67 207 68 205C69 203 70 200 70 199C70 196 84 169 89 164C90 163 92 159 93 157C95 154 104 145 116 133C142 108 143 107 149 104C152 102 159 98 164 94C176 86 193 78 196 78C198 78 200 77 203 76C205 75 211 74 216 73C221 73 226 72 229 71C235 68 278 68 283 71C288 74 302 74 309 71C313 70 318 69 322 69C326 69 330 68 333 67C335 66 341 65 346 65C350 64 356 63 358 62C366 60 475 60 482 62C485 64 495 65 508 65C512 65 516 66 518 67C521 68 525 69 531 69C536 69 540 70 542 71C544 71 550 73 554 74C558 74 564 76 566 77C569 78 573 78 588 78C605 78 607 78 612 80C615 81 620 82 624 82C627 82 632 83 636 85C640 86 644 87 646 87C647 87 649 88 651 89C653 90 657 91 659 91C661 92 664 92 664 93C665 93 670 96 676 98C687 103 697 108 724 121C739 129 740 129 750 140C756 146 762 152 763 154C764 155 767 159 770 162C773 165 776 170 777 173C779 175 782 181 784 185C786 190 789 196 790 198C790 201 792 205 792 206C793 208 794 213 795 216C795 220 796 225 797 227C800 235 801 275 797 283C796 285 795 289 795 292C794 297 792 303 787 313C780 326 780 327 769 337C759 347 757 349 743 356C741 357 737 358 734 359C732 360 727 361 725 362C722 363 719 364 717 364C713 364 713 365 717 369C719 371 720 373 720 374C721 375 722 377 724 379C728 383 730 387 730 392C730 394 731 397 732 400C734 405 734 417 732 421C731 423 730 426 730 429C730 438 714 465 708 465C708 465 705 467 702 469C699 471 690 476 682 480L667 487L673 491C676 493 681 496 684 497C691 501 706 515 707 519C708 521 709 524 711 526C715 530 720 540 721 546C721 549 722 553 723 555C726 559 726 593 723 598C722 600 721 603 721 605C720 608 718 611 717 613C715 615 713 618 712 620C709 625 701 632 691 636C686 639 682 641 681 641C681 641 673 643 666 646C665 646 665 646 666 648C666 649 668 652 669 655C671 658 674 662 676 664C677 666 679 669 679 669C679 670 681 673 684 676C687 681 688 682 688 686C688 689 689 692 690 695C694 701 694 710 691 718C689 721 688 725 688 726C688 727 686 730 684 734C681 739 680 741 675 743C672 745 668 747 667 748C663 752 651 757 647 757C644 757 641 758 638 759C632 762 553 762 547 759ZM638 741C647 739 656 735 662 731C669 726 673 718 673 707C673 699 673 698 669 690C667 685 662 678 659 673C656 668 650 660 646 653L639 642L632 640C609 632 586 615 569 593C561 583 551 572 544 567C540 563 539 562 539 558C538 553 538 553 543 550C547 547 549 547 558 554C568 560 568 560 577 573C587 586 606 605 613 610C635 624 657 630 673 625C697 619 714 589 707 564C700 535 681 513 654 502C640 496 635 496 621 499C615 501 605 503 598 504C592 504 584 506 582 506C580 507 573 507 568 508C562 508 553 509 547 510C541 511 532 512 526 513C510 515 380 516 371 514C361 513 360 513 363 519C365 521 366 523 366 523C366 524 367 525 368 527C370 529 371 533 375 550C381 576 373 603 356 615C348 621 336 626 327 627C319 628 314 633 310 644C305 658 302 665 296 674C287 689 286 696 290 705C295 715 310 725 322 729C341 733 390 735 406 732C419 729 420 728 434 721C448 713 453 709 451 704C450 702 450 696 450 691C450 681 451 679 457 674C460 672 463 672 468 675C471 677 471 682 469 687C467 691 467 692 469 698C471 711 478 723 486 728C493 732 538 741 558 743C563 743 582 744 599 744C628 743 631 743 638 741ZM329 608C338 606 342 604 348 598C361 582 362 559 350 534C345 524 337 515 331 511C322 507 291 506 280 510C273 512 270 520 269 542C268 563 272 576 281 590C286 598 289 601 296 604C305 610 318 611 329 608ZM406 494C410 490 415 488 415 491C415 492 417 492 428 492L440 492L439 495L437 497L470 497C522 496 529 495 544 492C552 491 562 490 568 490C573 489 578 489 579 489C579 488 586 487 595 486C609 484 628 480 632 478C634 478 638 476 643 475C664 470 689 458 699 449C711 436 714 428 714 412C715 398 713 394 704 385C701 381 697 376 695 373C691 368 684 363 680 363C671 363 652 355 640 346C630 339 612 320 601 303C593 293 581 277 580 276C580 276 578 273 576 270C575 268 573 265 573 265C572 264 567 256 564 251C562 247 562 247 557 247L553 248L553 233L553 218L557 216C561 214 561 214 564 215C568 217 569 218 572 225C574 231 588 255 596 265C599 269 604 275 607 279C614 289 616 292 628 307C640 321 640 321 652 330C669 344 674 346 698 346C730 346 739 343 758 324C766 316 770 310 774 298C779 285 780 278 780 257C780 221 775 203 755 176C743 158 737 152 726 144C717 138 687 122 679 120C678 119 672 117 668 115C644 104 625 99 603 97C593 96 592 96 587 97C582 99 582 99 560 93C546 89 524 86 501 83C495 82 488 81 486 81C477 79 418 77 398 77C374 78 328 85 306 91C301 92 299 92 296 91C291 90 279 88 260 87C249 87 244 87 232 89C225 90 215 92 211 92C204 93 196 96 190 100C188 101 183 103 180 105C168 112 152 123 143 132C138 136 132 142 129 144C120 151 114 158 109 167C106 172 102 177 100 180C86 198 79 223 80 254L80 268L85 278C92 291 107 306 119 312C133 319 162 324 176 323C186 321 197 315 208 304C214 297 218 294 221 294C227 292 248 268 256 253C263 239 270 228 273 225C279 221 286 223 287 230C288 235 279 252 264 275L257 285L250 285L244 285L244 295L244 304L242 304C236 303 222 315 205 336C199 344 192 352 190 353C182 359 169 377 168 384C167 385 166 389 165 392C160 409 160 416 165 428C173 446 197 463 220 468C222 468 229 470 234 471C238 473 249 476 257 477C265 479 274 482 277 482C284 484 309 489 318 490C322 491 331 492 338 492C346 493 356 495 362 495C368 496 379 497 388 497L403 497L406 494ZM236 350C231 349 230 346 231 336C232 325 233 322 241 316L244 314L244 332L244 351L241 351C240 351 237 350 236 350Z"/>
            <g class="pet-face">
              <ellipse class="pet-cheek" cx="252" cy="452" rx="34" ry="17"/>
              <ellipse class="pet-cheek" cx="592" cy="444" rx="34" ry="17"/>
              <path d="M384 453C379 451 379 451 379 445C378 440 378 440 382 438C390 433 400 440 396 448C395 450 389 455 388 454C388 454 386 453 384 453Z"/>
              <g class="eyes eyes-open"><path d="M277 436C268 434 259 427 254 419C252 416 250 413 249 411C244 403 243 381 246 363C248 354 248 352 246 352C244 351 244 350 244 332L244 313L248 310C253 307 252 306 247 305L244 305L244 295L244 285L250 285C255 285 256 285 255 287C255 289 257 290 268 292C271 293 281 295 290 297C305 301 317 303 331 306C339 308 341 307 343 304C348 295 360 296 361 305C362 308 361 310 358 315C353 322 348 325 341 325C335 325 335 325 338 330C342 337 343 341 339 346C337 349 337 350 336 365C336 374 336 383 335 386C334 389 334 393 333 396C331 405 322 420 314 428C304 437 291 440 277 436ZM533 434C533 433 531 433 529 433C518 431 505 421 496 409C493 404 491 392 491 376C491 368 491 361 491 360C493 359 490 356 486 355C474 354 474 338 487 320C493 312 501 306 516 301C531 296 546 297 566 305C577 309 584 317 591 332C592 335 592 344 590 348C589 350 587 351 586 352C584 353 583 354 583 356C583 357 583 359 584 359C585 360 585 362 586 373C586 381 584 393 581 400C581 402 580 404 579 406C578 408 577 410 577 411C576 411 576 412 576 413C576 417 572 423 569 425C567 425 564 427 561 429C559 430 554 432 551 433C546 434 534 435 533 434ZM523 338C529 338 542 337 552 337C573 337 573 337 569 330C565 325 564 324 556 321C540 315 528 315 514 321C507 324 506 326 502 331C499 334 497 338 497 339C497 340 496 340 523 338ZM318 337C319 336 315 329 311 326C309 324 304 322 298 320C285 316 274 316 264 321C257 324 250 331 252 333C252 334 259 335 267 335C274 336 284 336 288 337C299 338 318 338 318 337ZM454 282C449 281 446 278 446 273C446 266 446 266 450 264C453 262 454 262 457 263C463 266 469 264 484 254C507 239 521 234 546 230L552 230L552 224C552 220 553 224 553 233L553 248L546 248C534 249 525 252 509 260C501 265 492 269 489 271C476 280 463 284 454 282Z"/></g>
              <g class="eyes eyes-closed"><path class="ln" d="M246 370q44 24 88 0M490 364q45 24 90 0"/></g>
              <g class="eyes eyes-sleepy"><path class="ln" d="M236 362h112M482 356h112"/><path d="M250 368a42 34 0 0 0 84 0zM494 362a42 34 0 0 0 84 0z"/></g>
              <g class="eyes eyes-happy"><path class="ln" d="M248 388q42-58 84 0M492 382q43-58 86 0"/></g>
              <g class="eyes eyes-star"><ellipse cx="290" cy="372" rx="50" ry="62"/><ellipse cx="535" cy="366" rx="50" ry="62"/><circle class="pet-glint" cx="306" cy="348" r="17"/><circle class="pet-glint" cx="272" cy="396" r="8"/><circle class="pet-glint" cx="551" cy="342" r="17"/><circle class="pet-glint" cx="517" cy="390" r="8"/></g>
              <g class="eyes eyes-wide"><path class="ln" d="M246 286q40-26 82-8M496 278q40-22 82 4"/><circle cx="290" cy="372" r="24"/><circle cx="535" cy="366" r="24"/></g>
              <g class="eyes eyes-dizzy"><path class="ln" d="M290 372m-6 0a6 6 0 1 1 12 0a18 18 0 1 1-36 0a30 30 0 1 1 60 0a42 42 0 1 1-84 0M535 366m-6 0a6 6 0 1 1 12 0a18 18 0 1 1-36 0a30 30 0 1 1 60 0a42 42 0 1 1-84 0"/></g>
              <g class="eyes eyes-pout"><path class="ln" d="M236 296l96 34M602 290l-96 34"/><ellipse cx="292" cy="384" rx="34" ry="42"/><ellipse cx="533" cy="378" rx="34" ry="42"/></g>
              <g class="mouth mouth-smile"><path d="M415 491C415 490 416 489 418 488C423 486 425 483 425 479C425 476 426 475 428 473L431 470L436 471C445 474 448 480 444 487L441 492L428 492C417 492 415 492 415 491Z"/></g>
              <path class="mouth mouth-open" d="M413 470q22 36 44 0z"/>
              <ellipse class="mouth mouth-o" cx="434" cy="476" rx="10" ry="12"/>
              <path class="mouth mouth-flat ln" d="M418 478h30"/>
              <path class="mouth mouth-wave ln" d="M406 480q8-10 16 0t16 0t16 0"/>
              <path class="mouth mouth-pout ln" d="M418 484q16-18 32 0"/>
            </g>
          </g>
        </svg>
      </div>
    </div>
    <div class="pet-zzz"><span>z</span><span>z</span><span>Z</span></div>`;
  document.body.appendChild(pet);

  const hop = pet.querySelector('.pet-hop');
  const lean = pet.querySelector('.pet-lean');
  const face = pet.querySelector('.pet-face');
  const pupils = pet.querySelectorAll('.eyes-open, .eyes-wide');

  const size = () => pet.offsetWidth || 84;
  let x = innerWidth - 110, y = innerHeight - 150;   // where the pet stands (centre of its body)
  let tx = x, ty = y;                                  // where it wants to go
  let px = x, py = y;                                  // last pointer position
  let vx = 0, vy = 0;
  let pointerSpeed = 0, whirl = 0;
  let lastMove = performance.now();
  let mood = 'idle', moodUntil = 0;
  let clicks = [];
  let overTarget = false;
  let blinkAt = performance.now() + 2500;

  const setMood = (next, ms = 0) => {
    if (mood !== next) { mood = next; pet.dataset.mood = next; }
    moodUntil = ms ? performance.now() + ms : 0;
  };
  const locked = (now) => moodUntil && now < moodUntil;

  // Pointer tracking: the pet trails a little behind and below the pointer.
  addEventListener('pointermove', (e) => {
    const now = performance.now();
    const dt = Math.max(16, now - lastMove);
    const d = Math.hypot(e.clientX - px, e.clientY - py);
    pointerSpeed = pointerSpeed * .8 + (d / dt * 1000) * .2;
    px = e.clientX; py = e.clientY;
    const wasAsleep = mood === 'sleepy' || mood === 'asleep';
    lastMove = now;
    if (wasAsleep) setMood('surprised', 900);
    overTarget = !!(e.target.closest && e.target.closest('.scene-mirror, .scene-text, .social-links a, .live-card, .stage-card, .variety-card, .back-button'));
  }, { passive: true });

  // Taps on phones move the pet to where you tapped.
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') { px = e.clientX; py = e.clientY; lastMove = performance.now(); }
  }, { passive: true });

  const burst = (kind, n) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'pet-spark';
      s.textContent = kind === 'heart' ? '♡' : kind === 'puff' ? '💢' : '✦';
      const a = -Math.PI / 2 + (Math.random() - .5) * 1.8;
      const r = 34 + Math.random() * 30;
      s.style.left = `${x}px`;
      s.style.top = `${y - size() * .35}px`;
      s.style.setProperty('--dx', `${Math.cos(a) * r}px`);
      s.style.setProperty('--dy', `${Math.sin(a) * r}px`);
      s.style.animationDelay = `${i * 60}ms`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1400 + i * 60);
    }
  };

  pet.addEventListener('click', (e) => {
    e.stopPropagation();
    const now = performance.now();
    clicks = clicks.filter((t) => now - t < 2200).concat(now);
    lastMove = now;
    if (clicks.length >= 5) {
      clicks = [];
      setMood('pout', 2200);
      burst('puff', 1);
    } else {
      setMood('happy', 1300);
      hop.classList.remove('is-jumping');
      void hop.offsetWidth;
      hop.classList.add('is-jumping');
      burst(Math.random() < .6 ? 'heart' : 'star', 3);
    }
  });
  hop.addEventListener('animationend', () => hop.classList.remove('is-jumping'));

  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const s = size();
    const idleFor = now - lastMove;

    // Target: beside the pointer, on the side it came from, so it never covers what you point at.
    const side = (px > x ? -1 : 1);
    tx = px + side * s * .9;
    ty = py + s * .55;
    tx = Math.min(innerWidth - s * .55, Math.max(s * .55, tx));
    ty = Math.min(innerHeight - s * .6, Math.max(s * .6, ty));

    const dx = tx - x, dy = ty - y;
    const dist = Math.hypot(dx, dy);
    const sleeping = mood === 'sleepy' || mood === 'asleep';
    const speed = sleeping ? 0 : (calm.matches ? 3 : 5.5);
    vx += (dx * speed - vx) * Math.min(1, dt * 6);
    vy += (dy * speed - vy) * Math.min(1, dt * 6);
    x += vx * dt; y += vy * dt;
    const moving = Math.hypot(vx, vy) > 40 && dist > 6;

    // Fast circles or zig-zags make it dizzy.
    pointerSpeed *= Math.pow(.02, dt);
    whirl = pointerSpeed > 2600 ? whirl + dt : Math.max(0, whirl - dt * 2);
    const pointerNear = Math.hypot(px - x, py - y) < s * .5;

    if (!locked(now)) {
      if (whirl > .7) { setMood('dizzy', 1800); whirl = 0; }
      else if (idleFor > 22000) setMood('asleep');
      else if (idleFor > 9000) setMood('sleepy');
      else if (pointerNear) setMood('shy');
      else if (overTarget) setMood('excited');
      else setMood(moving ? 'walk' : 'idle');
    }

    // Blink every few seconds while awake.
    if (now > blinkAt) {
      pet.classList.add('is-blinking');
      setTimeout(() => pet.classList.remove('is-blinking'), 140);
      blinkAt = now + 2200 + Math.random() * 3200;
    }

    // Eyes look toward the pointer.
    const lx = Math.max(-1, Math.min(1, (px - x) / 160));
    const ly = Math.max(-1, Math.min(1, (py - y) / 160));
    pupils.forEach((g) => g.setAttribute('transform', `translate(${(lx * 14).toFixed(1)} ${(ly * 10).toFixed(2)})`));
    face.setAttribute('transform', `translate(${(lx * 9).toFixed(1)} ${(ly * 6).toFixed(2)})`);

    const tilt = Math.max(-14, Math.min(14, vx / 28));
    const squash = Math.min(.08, Math.hypot(vx, vy) / 9000);
    lean.style.transform = `rotate(${tilt.toFixed(2)}deg) scale(${(1 + squash).toFixed(3)}, ${(1 - squash).toFixed(3)})`;
    pet.style.transform = `translate3d(${(x - s / 2).toFixed(1)}px, ${(y - s / 2).toFixed(1)}px, 0)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
